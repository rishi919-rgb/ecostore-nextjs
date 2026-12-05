import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCategoriesSummary,
  getProducts,
} from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";

export const revalidate = 60;

type CategorySlugPageProps = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ page?: string }>;
};

export default async function CategorySlugPage({
  params,
  searchParams,
}: CategorySlugPageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const rawCategory = decodeURIComponent(slug[0] || "");
  const rawSubCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const [categories, result] = await Promise.all([
    getCategoriesSummary(),
    getProducts({
      category: rawCategory,
      subCategory: rawSubCategory,
      page,
      limit: 12,
    }),
  ]);

  const matchingCategory = categories.find(
    (c) => c.name.toLowerCase() === rawCategory.toLowerCase()
  );

  if (!matchingCategory && result.total === 0) {
    notFound();
  }

  const displayCategory = matchingCategory?.name || rawCategory;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-emerald-600">
          Home
        </Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-emerald-600">
          Categories
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(displayCategory.toLowerCase())}`}
          className="hover:text-emerald-600"
        >
          {displayCategory}
        </Link>
        {rawSubCategory && (
          <>
            <span>/</span>
            <span className="font-semibold capitalize text-slate-900">
              {rawSubCategory.replace(/-/g, " ")}
            </span>
          </>
        )}
      </nav>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-3xl font-bold capitalize text-slate-900">
          {rawSubCategory
            ? `${displayCategory} — ${rawSubCategory.replace(/-/g, " ")}`
            : displayCategory}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Showing {result.products.length} of {result.total} products
        </p>

        {matchingCategory && matchingCategory.subCategories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/categories/${encodeURIComponent(
                displayCategory.toLowerCase()
              )}`}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                !rawSubCategory
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All {displayCategory}
            </Link>
            {matchingCategory.subCategories.map((sub) => {
              const active =
                rawSubCategory?.toLowerCase() === sub.toLowerCase();
              return (
                <Link
                  key={sub}
                  href={`/categories/${encodeURIComponent(
                    displayCategory.toLowerCase()
                  )}/${encodeURIComponent(sub.toLowerCase())}`}
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    active
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {sub.replace(/-/g, " ")}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {result.products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm text-slate-600">
            No products found in this subcategory.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {result.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">
            Page {result.page} of {result.totalPages}
          </p>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={`?page=${result.page - 1}`}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Previous
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={`?page=${result.page + 1}`}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
