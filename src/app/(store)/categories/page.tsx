import Link from "next/link";
import { getCategoriesSummary } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategoriesSummary();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">All Categories</h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse {categories.length} product categories and their subcategories
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.name}
            className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <Link
              href={`/categories/${encodeURIComponent(cat.name.toLowerCase())}`}
              className="flex items-center gap-4 group"
            >
              <img
                src={
                  cat.sampleImage ||
                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"
                }
                alt={cat.name}
                className="h-16 w-16 shrink-0 rounded-xl object-cover bg-slate-100"
              />
              <div>
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600">
                  {cat.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {cat.count} active products
                </p>
              </div>
            </Link>

            {cat.subCategories.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {cat.subCategories.slice(0, 8).map((sub) => (
                  <Link
                    key={sub}
                    href={`/categories/${encodeURIComponent(
                      cat.name.toLowerCase()
                    )}/${encodeURIComponent(sub.toLowerCase())}`}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    {sub.replace(/-/g, " ")}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
