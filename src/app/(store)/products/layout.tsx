import { Suspense } from "react";
import {
  getCategoriesSummary,
  getFilterBrands,
} from "@/lib/services/product.service";
import ProductsFilterSidebar from "@/components/store/ProductsFilterSidebar";
import ProductsShell from "@/components/store/ProductsShell";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, brands] = await Promise.all([
    getCategoriesSummary(),
    getFilterBrands(),
  ]);

  return (
    <ProductsShell
      sidebar={
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl bg-slate-200" />
          }
        >
          <ProductsFilterSidebar categories={categories} brands={brands} />
        </Suspense>
      }
    >
      {children}
    </ProductsShell>
  );
}
