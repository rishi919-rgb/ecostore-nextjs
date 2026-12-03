import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";

export async function getHydratedCart(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).populate("items.product").lean();
  if (!cart || !Array.isArray(cart.items)) {
    return [];
  }

  const hydrated: CartItemDTO[] = [];
  const validDbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[] = [];
  let needsCleanup = false;

  for (const item of cart.items) {
    const product = item.product as unknown as {
      _id?: mongoose.Types.ObjectId;
      name?: string;
      price?: number;
      images?: string[];
      stock?: number;
      isActive?: boolean;
    } | null;

    if (!product || !product._id || !product.isActive || (product.stock ?? 0) <= 0) {
      needsCleanup = true;
      continue;
    }

    const stock = Number(product.stock ?? 0);
    const clampedQty = Math.min(Math.max(1, Number(item.quantity) || 1), stock);
    if (clampedQty !== item.quantity) {
      needsCleanup = true;
    }

    validDbItems.push({
      product: product._id,
      variant: item.variant || "Standard",
      quantity: clampedQty,
    });

    hydrated.push({
      productId: product._id.toString(),
      name: product.name || "Product",
      price: Number(product.price ?? 0),
      image:
        Array.isArray(product.images) && product.images.length > 0
          ? product.images[0]
          : "/images/logo.svg",
      variant: item.variant || "Standard",
      quantity: clampedQty,
      stock,
    });
  }

  if (needsCleanup) {
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: validDbItems } },
      { upsert: true }
    );
  }

  return hydrated;
}

export async function syncUserCart(
  userId: string,
  mode: "merge" | "replace",
  incomingItems: { productId: string; variant: string; quantity: number }[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();

  const validIncomingIds = incomingItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  const existingCart =
    mode === "merge" ? await Cart.findOne({ user: userId }).lean() : null;

  const existingIds =
    existingCart?.items?.map((i) => i.product.toString()) ?? [];

  const allProductIds = [...new Set([...validIncomingIds, ...existingIds])];
  const products = await Product.find({
    _id: { $in: allProductIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productMap = new Map(
    products.map((p) => [p._id.toString(), p])
  );

  const mergedMap = new Map<
    string,
    { product: mongoose.Types.ObjectId; variant: string; quantity: number }
  >();

  if (mode === "merge" && existingCart?.items) {
    for (const item of existingCart.items) {
      const pid = item.product.toString();
      const prod = productMap.get(pid);
      if (!prod) continue;
      const variant = item.variant || "Standard";
      const key = `${pid}::${variant}`;
      const qty = Math.min(Math.max(1, item.quantity), prod.stock);
      mergedMap.set(key, {
        product: prod._id,
        variant,
        quantity: qty,
      });
    }
  }

  for (const item of incomingItems) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const prod = productMap.get(item.productId);
    if (!prod) continue;
    const variant = (item.variant || "Standard").trim() || "Standard";
    const key = `${item.productId}::${variant}`;
    const prev = mergedMap.get(key);
    const nextQty = prev ? prev.quantity + item.quantity : item.quantity;
    mergedMap.set(key, {
      product: prod._id,
      variant,
      quantity: Math.min(Math.max(1, nextQty), prod.stock),
    });
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: Array.from(mergedMap.values()) } },
    { upsert: true, new: true }
  );

  return getHydratedCart(userId);
}
