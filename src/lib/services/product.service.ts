import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import type { ProductType } from "@/types/products";

export function serializeProduct(doc: Partial<IProduct> & { _id: unknown }): ProductType {
  return {
    _id: String(doc._id),
    legacyId: doc.legacyId,
    name: doc.name ?? "",
    slug: doc.slug ?? "",
    description: doc.description ?? "",
    price: Number(doc.price ?? 0),
    stock: Number(doc.stock ?? 0),
    category: doc.category ?? "General",
    subCategory: doc.subCategory ?? "general",
    brand: doc.brand ?? "Generic",
    images: Array.isArray(doc.images) ? doc.images : [],
    variants:
      Array.isArray(doc.variants) && doc.variants.length > 0
        ? doc.variants
        : ["Standard"],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isFeatured: Boolean(doc.isFeatured),
    isActive: doc.isActive !== undefined ? Boolean(doc.isActive) : true,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : undefined,
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type GetProductsOptions = {
  ids?: string[];
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  featuredOnly?: boolean;
};

export async function getProducts(options: GetProductsOptions = {}) {
  await connectToDatabase();

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (!options.includeInactive) {
    filter.isActive = true;
  }

  if (options.ids && options.ids.length > 0) {
    const validIds = options.ids
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));
    filter._id = { $in: validIds };
  }

  if (options.featuredOnly) {
    filter.isFeatured = true;
  }

  if (options.category && options.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(options.category.trim())}$`, "i");
  }

  if (options.subCategory && options.subCategory.trim()) {
    filter.subCategory = new RegExp(
      `^${escapeRegex(options.subCategory.trim())}$`,
      "i"
    );
  }

  if (options.brand && options.brand.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(options.brand.trim())}$`, "i");
  }

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      priceFilter.$gte = options.minPrice;
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      priceFilter.$lte = options.maxPrice;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }

  if (options.search && options.search.trim()) {
    const regex = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (options.sort) {
    case "price_asc":
      sortObj = { price: 1, _id: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1, _id: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1, _id: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<ProductType | null> {
  await connectToDatabase();

  const query: Record<string, unknown> = includeInactive
    ? {}
    : { isActive: true };

  if (mongoose.Types.ObjectId.isValid(id)) {
    query._id = id;
  } else {
    query.slug = id.toLowerCase();
  }

  const doc = await Product.findOne(query).lean();
  if (!doc) return null;
  return serializeProduct(doc);
}

export async function getRelatedProducts(
  product: ProductType,
  limit = 4
): Promise<ProductType[]> {
  await connectToDatabase();

  const docs = await Product.find({
    isActive: true,
    category: product.category,
    _id: { $ne: new mongoose.Types.ObjectId(product._id) },
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d));
}

export async function getFeaturedProductIds(limit = 20): Promise<string[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ isFeatured: -1, rating: -1 })
    .limit(limit)
    .select("_id")
    .lean();
  return docs.map((d) => String(d._id));
}

export type CategorySummary = {
  name: string;
  count: number;
  subCategories: string[];
  sampleImage: string;
};

export async function getCategoriesSummary(): Promise<CategorySummary[]> {
  await connectToDatabase();

  const rows = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
        subCategories: { $addToSet: "$subCategory" },
        sampleImage: { $first: { $arrayElemAt: ["$images", 0] } },
      },
    },
    { $sort: { count: -1, _id: 1 } },
  ]);

  return rows.map((r) => ({
    name: r._id as string,
    count: r.count as number,
    subCategories: ((r.subCategories as string[]) || []).sort(),
    sampleImage: (r.sampleImage as string) || "",
  }));
}

export async function getFilterBrands(category?: string): Promise<string[]> {
  await connectToDatabase();
  const match: Record<string, unknown> = { isActive: true };
  if (category && category.trim()) {
    match.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
  }
  const brands = await Product.distinct("brand", match);
  return (brands as string[]).filter(Boolean).sort().slice(0, 30);
}

export async function createProduct(input: {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isFeatured: boolean;
  isActive: boolean;
}): Promise<ProductType> {
  await connectToDatabase();

  let slug = slugify(input.name) || "product";
  const existingSlug = await Product.exists({ slug });
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const created = await Product.create({
    ...input,
    slug,
    variants: input.variants.length > 0 ? input.variants : ["Standard"],
  });

  return serializeProduct(created.toObject());
}

export async function updateProduct(
  id: string,
  input: Partial<{
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subCategory: string;
    brand: string;
    images: string[];
    variants: string[];
    isFeatured: boolean;
    isActive: boolean;
  }>
): Promise<ProductType | null> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) return null;
  return serializeProduct(updated);
}

export async function deleteProduct(
  id: string
): Promise<{ deleted: boolean; softDeleted: boolean } | null> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  const product = await Product.findById(id);
  if (!product) return null;

  const hasOrders = await Order.exists({ "items.product": product._id });
  if (hasOrders) {
    product.isActive = false;
    await product.save();
    return { deleted: true, softDeleted: true };
  }

  await Product.deleteOne({ _id: product._id });
  return { deleted: true, softDeleted: false };
}
