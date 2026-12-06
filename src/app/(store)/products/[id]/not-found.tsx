import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Product Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The product you are looking for does not exist or is no longer active.
      </p>
      <Link
        href="/products"
        className="mt-6 inline-block rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Back to Products
      </Link>
    </div>
  );
}
