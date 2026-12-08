import Link from "next/link";

export default function AdminOrderNotFound() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Order Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The requested order ID does not exist.
      </p>
      <Link
        href="/admin/orders"
        className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white"
      >
        Back to Orders
      </Link>
    </div>
  );
}
