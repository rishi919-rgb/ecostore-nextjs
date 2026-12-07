import Link from "next/link";

export default function OrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Order Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        We could not find this order, or you do not have permission to view it.
      </p>
      <Link
        href="/orders"
        className="mt-5 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Back to My Orders
      </Link>
    </div>
  );
}
