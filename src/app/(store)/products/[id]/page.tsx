import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import {
  getFeaturedProductIds,
  getProductById,
} from "@/lib/services/product.service";
import { formatCurrency } from "@/lib/pricing";
import ProductPurchaseControls from "@/components/store/ProductPurchaseControls";
import ProductReviewsSection from "@/components/store/ProductReviewsSection";
import RelatedProductsSection from "@/components/store/RelatedProductsSection";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const ids = await getFeaturedProductIds(20);
    return ids.map((id) => ({ id }));
  } catch {
    return [];
  }
}

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductById(id, false);

  if (!product) {
    notFound();
  }

  const mainImage =
    product.images[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop";

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-emerald-600">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(
            product.category.toLowerCase()
          )}`}
          className="hover:text-emerald-600"
        >
          {product.category}
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${encodeURIComponent(
            product.category.toLowerCase()
          )}/${encodeURIComponent(product.subCategory.toLowerCase())}`}
          className="capitalize hover:text-emerald-600"
        >
          {product.subCategory.replace(/-/g, " ")}
        </Link>
        <span>/</span>
        <span className="font-medium text-slate-900">{product.name}</span>
      </nav>

      {/* Main Product Card */}
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-xl bg-slate-100">
            <img
              src={mainImage}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(0, 4).map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <span>{product.brand}</span>
              <span>&bull;</span>
              <span>{product.category}</span>
            </div>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-slate-900">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-slate-500">
                ({product.numReviews}{" "}
                {product.numReviews === 1 ? "review" : "reviews"})
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  product.stock > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </span>
            </div>
          </div>

          <div className="text-3xl font-extrabold text-slate-900">
            {formatCurrency(product.price)}
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          <ProductPurchaseControls
            productId={product._id}
            name={product.name}
            price={product.price}
            image={mainImage}
            variants={product.variants}
            stock={product.stock}
          />
        </div>
      </div>

      {/* Suspense: Customer Reviews */}
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
        }
      >
        <ProductReviewsSection
          productId={product._id}
          rating={product.rating}
          numReviews={product.numReviews}
        />
      </Suspense>

      {/* Suspense: Related Products */}
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
        }
      >
        <RelatedProductsSection product={product} />
      </Suspense>
    </div>
  );
}
