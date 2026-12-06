"use client";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
      <h2 className="text-xl font-bold text-slate-900">
        Unable to load products
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {error.message || "An unexpected error occurred while fetching products."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Try Again
      </button>
    </div>
  );
}
