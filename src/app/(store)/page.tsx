import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import {
  getCategoriesSummary,
  getProducts,
} from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [featuredResult, newArrivalsResult, categories] = await Promise.all([
    getProducts({ featuredOnly: true, limit: 8, sort: "rating" }),
    getProducts({ limit: 8, sort: "newest" }),
    getCategoriesSummary(),
  ]);

  const topCategories = categories.slice(0, 8);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="space-y-6">
            <span className="inline-block rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Full-Stack Next.js Storefront
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Quality Essentials, Delivered to Your Doorstep.
            </h1>
            <p className="max-w-xl text-base text-slate-300 sm:text-lg">
              Browse thousands of products across electronics, home, fitness,
              fashion, and more. Enjoy seamless Cash on Delivery checkout and
              hassle-free 7-day returns.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Explore Categories
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <Truck className="mb-3 h-7 w-7 text-emerald-400" />
              <h3 className="font-semibold">Cash on Delivery</h3>
              <p className="mt-1 text-xs text-slate-300">
                Free shipping on orders over $100 with simple COD payment.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <RefreshCw className="mb-3 h-7 w-7 text-emerald-400" />
              <h3 className="font-semibold">7-Day Returns</h3>
              <p className="mt-1 text-xs text-slate-300">
                Request returns directly from your order page within 7 days.
              </p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <ShieldCheck className="mb-2 h-7 w-7 text-emerald-400" />
              <h3 className="font-semibold">Verified Buyer Reviews</h3>
              <p className="mt-1 text-xs text-slate-300">
                Every product review comes from customers with verified
                delivered orders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Shop by Category
            </h2>
            <p className="text-sm text-slate-600">
              Curated collections across {categories.length} categories
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {topCategories.map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${encodeURIComponent(cat.name.toLowerCase())}`}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <img
                src={
                  cat.sampleImage ||
                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"
                }
                alt={cat.name}
                className="h-14 w-14 shrink-0 rounded-lg object-cover bg-slate-100"
              />
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-slate-900 group-hover:text-emerald-600">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500">{cat.count} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Products
            </h2>
            <p className="text-sm text-slate-600">
              Top-rated picks chosen by our team
            </p>
          </div>
          <Link
            href="/products?sort=rating"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredResult.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">New Arrivals</h2>
            <p className="text-sm text-slate-600">
              Fresh additions to our catalog
            </p>
          </div>
          <Link
            href="/products?sort=newest"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Browse Catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivalsResult.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
