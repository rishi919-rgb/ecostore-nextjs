export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
        <p className="mt-2 text-sm text-slate-600">
          Have a question about an order, delivery, or return? Reach out to our
          customer support team.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">Email</h2>
            <p className="mt-1 text-sm text-emerald-700">support@ecostore.com</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">Phone</h2>
            <p className="mt-1 text-sm text-slate-700">+1 (800) 555-0199</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <h2 className="text-sm font-semibold text-slate-900">Hours</h2>
            <p className="mt-1 text-sm text-slate-700">Mon–Sat, 9 AM – 6 PM</p>
          </div>
        </div>
      </div>
    </div>
  );
}
