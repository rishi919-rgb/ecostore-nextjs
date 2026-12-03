import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { calculateOrderTotals } from "@/lib/pricing";
import {
  STOCK_RESTORE_STATUSES,
  validateStatusTransition,
} from "@/lib/order-status";
import type {
  OrderDTO,
  OrderStatus,
  ShippingAddressDTO,
  UserRole,
} from "@/types";

export function serializeOrder(doc: Partial<IOrder> & { _id: unknown }): OrderDTO {
  const rawUser = doc.user as unknown;
  let userField: OrderDTO["user"] = "";

  if (rawUser && typeof rawUser === "object" && "_id" in (rawUser as object) && "email" in (rawUser as object)) {
    const u = rawUser as { _id: unknown; name?: string; email?: string };
    userField = {
      _id: String(u._id),
      name: u.name || "Customer",
      email: u.email || "",
    };
  } else if (rawUser) {
    userField = String(rawUser);
  }

  return {
    _id: String(doc._id),
    orderNumber: doc.orderNumber ?? "",
    user: userField,
    items: (doc.items ?? []).map((item) => ({
      product: String(item.product),
      name: item.name,
      image: item.image,
      price: Number(item.price),
      variant: item.variant || "Standard",
      quantity: Number(item.quantity),
    })),
    shippingAddress: {
      fullName: doc.shippingAddress?.fullName ?? "",
      phone: doc.shippingAddress?.phone ?? "",
      addressLine: doc.shippingAddress?.addressLine ?? "",
      city: doc.shippingAddress?.city ?? "",
      state: doc.shippingAddress?.state ?? "",
      pincode: doc.shippingAddress?.pincode ?? "",
    },
    subtotal: Number(doc.subtotal ?? 0),
    shippingFee: Number(doc.shippingFee ?? 0),
    total: Number(doc.total ?? 0),
    paymentMethod: "COD",
    status: (doc.status ?? "PENDING") as OrderStatus,
    statusHistory: (doc.statusHistory ?? []).map((h) => ({
      status: h.status,
      changedBy: String(h.changedBy),
      role: h.role,
      note: h.note || "",
      changedAt: h.changedAt ? new Date(h.changedAt).toISOString() : new Date().toISOString(),
    })),
    deliveredAt: doc.deliveredAt ? new Date(doc.deliveredAt).toISOString() : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export async function createOrderFromDbCart(
  userId: string,
  shippingAddress: ShippingAddressDTO
): Promise<
  | { ok: true; status: 201; order: OrderDTO }
  | { ok: false; status: 400 | 409; error: string }
> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  if (!cart || cart.items.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "Your cart is empty. Add items before checking out.",
    };
  }

  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const item of cart.items) {
    const product = item.product as unknown as {
      _id: mongoose.Types.ObjectId;
      name: string;
      price: number;
      stock: number;
      images: string[];
      isActive: boolean;
    } | null;

    if (!product || !product.isActive) {
      return {
        ok: false,
        status: 409,
        error: "One or more items in your cart are no longer available.",
      };
    }

    if (product.stock < item.quantity) {
      return {
        ok: false,
        status: 409,
        error: `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
      };
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image:
        Array.isArray(product.images) && product.images.length > 0
          ? product.images[0]
          : "/images/logo.svg",
      price: Number(product.price),
      variant: item.variant || "Standard",
      quantity: item.quantity,
    });
  }

  // Atomically decrement stock and rollback if any fails
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  for (const item of orderItems) {
    const updatedProduct = await Product.findOneAndUpdate(
      {
        _id: item.product,
        isActive: true,
        stock: { $gte: item.quantity },
      },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updatedProduct) {
      for (const prev of decremented) {
        await Product.updateOne(
          { _id: prev.productId },
          { $inc: { stock: prev.quantity } }
        );
      }
      return {
        ok: false,
        status: 409,
        error: `Product "${item.name}" is out of stock.`,
      };
    }
    decremented.push({ productId: item.product, quantity: item.quantity });
  }

  const { subtotal, shippingFee, total } = calculateOrderTotals(orderItems);
  const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const order = await Order.create({
    orderNumber,
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: userId,
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

  return {
    ok: true,
    status: 201,
    order: serializeOrder(order.toObject()),
  };
}

export async function getUserOrders(
  userId: string,
  filter?: string
): Promise<OrderDTO[]> {
  await connectToDatabase();

  const query: Record<string, unknown> = { user: userId };

  switch (filter) {
    case "active":
      query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
      break;
    case "delivered":
      query.status = "DELIVERED";
      break;
    case "cancelled":
      query.status = { $in: ["CANCELLED", "REJECTED"] };
      break;
    case "returns":
      query.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
      break;
    default:
      break;
  }

  const docs = await Order.find(query).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d));
}

export async function getAdminOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 15));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};

  if (options.status && options.status !== "ALL") {
    query.status = options.status;
  }

  if (options.search && options.search.trim()) {
    const term = options.search.trim();
    const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    query.$or = [{ orderNumber: regex }, { user: { $in: userIds } }];
  }

  const [docs, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderById(orderId: string): Promise<OrderDTO | null> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;

  const doc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();
  if (!doc) return null;
  return serializeOrder(doc);
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<
  | { ok: true; status: 200; order: OrderDTO }
  | { ok: false; status: 400 | 403 | 404 | 409; error: string }
> {
  await connectToDatabase();

  if (!mongoose.Types.ObjectId.isValid(params.orderId)) {
    return { ok: false, status: 404, error: "Order not found." };
  }

  const order = await Order.findById(params.orderId);
  if (!order) {
    return { ok: false, status: 404, error: "Order not found." };
  }

  if (
    params.actorRole === "USER" &&
    order.user.toString() !== params.actorId
  ) {
    return {
      ok: false,
      status: 403,
      error: "You do not have permission to update this order.",
    };
  }

  const check = validateStatusTransition(
    order.status,
    params.nextStatus,
    params.actorRole,
    order.deliveredAt
  );

  if (!check.ok) {
    return {
      ok: false,
      status: 409,
      error: check.error || "Invalid order status transition.",
    };
  }

  const noteText = (params.note ?? "").trim();
  if (check.requiresNote && noteText.length < 3) {
    return {
      ok: false,
      status: 400,
      error: "Please provide a reason (at least 3 characters).",
    };
  }

  const updateFields: Record<string, unknown> = {
    status: params.nextStatus,
  };
  if (params.nextStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: params.nextStatus,
          changedBy: params.actorId,
          role: params.actorRole,
          note: noteText,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    return {
      ok: false,
      status: 409,
      error: "Order status changed concurrently. Please refresh and try again.",
    };
  }

  // Restore product stock when cancelled, rejected, or returned
  if (STOCK_RESTORE_STATUSES.includes(params.nextStatus)) {
    for (const item of updated.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  // Record revenue ledger entries for DELIVERED (+total) and RETURNED (-total)
  if (params.nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
    });
  } else if (params.nextStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -updated.total,
    });
  }

  return {
    ok: true,
    status: 200,
    order: serializeOrder(updated.toObject()),
  };
}
