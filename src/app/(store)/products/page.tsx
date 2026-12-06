import { Suspense } from "react";
import Link from "next/link";
import { getProducts } from "@/lib/services/product.service";
import ProductCard from "@/components/store/ProductCard";
import ProductsSortSelect from "@/components/store/ProductsSortSelect";

export const revalidate = 60;

type ProductsPageProps = {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const sp = await searchParams;

  const page = Math.max(1, Number(sp.page) || 1);
  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const result = await getProducts({
    search: sp.search,
    category: sp.category,
    subCategory: sp.subCategory,
    brand: sp.brand,
    minPrice,
    maxPrice,
    sort: sp.sort || "newest",
    page,
    limit: 12,
  });

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (sp.search) params.set("search", sp.search);
    if (sp.sort) params.set("sort", sp.sort);
    if (sp.category) params.set("category", sp.category);
    if (sp.subCategory) params.set("subCategory", sp.subCategory);
    if (sp.brand) params.set("brand", sp.brand);
    if (sp.minPrice) params.set("minPrice", sp.minPrice);
    if (sp.maxPrice) params.set("maxPrice", sp.maxPrice);
    params.set("page", String(targetPage));
    return `/products?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {sp.category ? `${sp.category} Products` : "All Products"}
          </h1>
          <p className="text-sm text-slate-600">
            Showing {result.products.length} of {result.total} results
            {sp.search ? ` for "${sp.search}"` : ""}
          </p>
        </div>

        <Suspense fallback={<div className="h-9 w-40 rounded bg-slate-100" />}>
          <ProductsSortSelect />
        </Suspense>
      </div>

      {/* Grid */}
      {result.products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No products matched your filters
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your filters or searching with a different keyword.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {result.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {result.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
        >
          <p className="text-sm text-slate-600">
            Page <span className="font-semibold">{result.page}</span> of{" "}
            <span className="font-semibold">{result.totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            {result.page > 1 ? (
              <Link
                href={buildPageHref(result.page - 1)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Previous
              </Link>
            ) : (
              <span className="rounded-lg border border-slate-100 px-3 py-1.5 text-sm font-medium text-slate-300">
                Previous
              </span>
            )}

            {result.page < result.totalPages ? (
              <Link
                href={buildPageHref(result.page + 1)}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                Next
              </Link>
            ) : (
              <span className="rounded-lg border border-slate-100 px-3 py-1.5 text-sm font-medium text-slate-300">
                Next
              </span>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
