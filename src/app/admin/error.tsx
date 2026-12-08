"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
      <h2 className="text-xl font-bold text-slate-900">
        Admin Panel Error
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {error.message || "Unable to load admin data."}
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-4 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Try Again
      </button>
    </div>
  );
}
