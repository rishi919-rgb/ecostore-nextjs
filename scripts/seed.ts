import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "../src/lib/mongodb";
import { User } from "../src/models/User";
import { Product } from "../src/models/Product";

// Load .env.local if MONGODB_URI is not already set in the environment
function loadEnvLocal() {
  if (process.env.MONGODB_URI) return;
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

type RawProduct = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number | boolean;
  stock: number;
  category: string;
  subcategory?: string;
  subCategory?: string;
  brand: string;
  image?: string;
  images?: string[];
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isActive?: boolean;
};

function computePrice(item: RawProduct): number {
  if (typeof item.price === "number" && item.price > 0) {
    return Number(item.price.toFixed(2));
  }
  const base = 14 + ((item.id * 29) % 240);
  const cents = [0.99, 0.49, 0.0, 0.95][item.id % 4];
  return Number((base + cents).toFixed(2));
}

function getDefaultVariants(category: string): string[] {
  const lower = category.toLowerCase();
  if (lower.includes("clothing") || lower.includes("footwear")) {
    return ["S", "M", "L", "XL"];
  }
  if (lower.includes("electronics") || lower.includes("gaming") || lower.includes("audio")) {
    return ["Standard", "Pro", "Black Edition"];
  }
  return ["Standard", "Value Pack"];
}

async function main() {
  loadEnvLocal();
  await connectToDatabase();

  const shouldReset = process.argv.includes("--reset");

  // 1. Seed Admin and Demo Customer
  const adminEmail = "admin@ecostore.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });
    console.log("Created admin user: admin@ecostore.com / Admin@123");
  } else {
    console.log("Admin user already exists: admin@ecostore.com");
  }

  const demoEmail = "user@ecostore.com";
  const existingDemo = await User.findOne({ email: demoEmail });
  if (!existingDemo) {
    const hashedPassword = await bcrypt.hash("User@123", 10);
    await User.create({
      name: "Demo Customer",
      email: demoEmail,
      password: hashedPassword,
      role: "USER",
    });
    console.log("Created demo user: user@ecostore.com / User@123");
  } else {
    console.log("Demo user already exists: user@ecostore.com");
  }

  // 2. Seed Products from backend/products.json
  const existingCount = await Product.countDocuments();
  if (existingCount > 0 && !shouldReset) {
    console.log(`Products already seeded (${existingCount} found). Pass --reset to re-seed products.`);
    process.exit(0);
  }

  if (shouldReset) {
    await Product.deleteMany({});
    try {
      await Product.collection.dropIndex("legacyId_1");
    } catch {
      // Index may not exist
    }
    console.log("Cleared existing products (--reset).");
  }

  const jsonPath = path.join(process.cwd(), "backend", "products.json");
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Could not find ${jsonPath}`);
  }

  const rawProducts: RawProduct[] = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
  const seenSlugs = new Set<string>();

  const docs = rawProducts.map((item) => {
    let slug = (item.slug || `product-${item.id}`).trim().toLowerCase();
    if (seenSlugs.has(slug)) {
      slug = `${slug}-${item.id}`;
    }
    seenSlugs.add(slug);

    const images =
      item.images && item.images.length > 0
        ? item.images
        : item.image
        ? [item.image]
        : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80"];

    return {
      legacyId: item.id,
      name: item.name,
      slug,
      description: item.description,
      price: computePrice(item),
      stock: typeof item.stock === "number" ? Math.max(0, item.stock) : 25,
      category: item.category || "General",
      subCategory: item.subCategory || item.subcategory || "general",
      brand: item.brand || "EcoBrand",
      images,
      variants: getDefaultVariants(item.category || ""),
      rating: typeof item.rating === "number" ? Math.min(5, Math.max(0, item.rating)) : 0,
      numReviews: 0,
      isFeatured: Boolean(item.isFeatured),
      isActive: item.isActive !== undefined ? Boolean(item.isActive) : true,
    };
  });

  await Product.insertMany(docs, { ordered: false });
  console.log(`Successfully seeded ${docs.length} products into MongoDB.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
