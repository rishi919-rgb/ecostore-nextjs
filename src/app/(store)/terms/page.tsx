export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
        <h1 className="text-3xl font-bold text-slate-900">
          Terms &amp; Conditions
        </h1>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">
            1. Orders &amp; Cash on Delivery
          </h2>
          <p className="text-sm text-slate-600">
            All orders are currently processed via Cash on Delivery (COD).
            Totals are verified on the server using active catalog prices at
            the time of order placement.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">
            2. Cancellations
          </h2>
          <p className="text-sm text-slate-600">
            Orders may be cancelled by the customer while in Pending or
            Confirmed status. Once an order is shipped, cancellation is no
            longer available.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">
            3. 7-Day Return Policy
          </h2>
          <p className="text-sm text-slate-600">
            Customers may request a return within 7 days of delivery from their
            order details page. Approved returns restore product inventory and
            record a refund entry.
          </p>
        </section>
      </div>
    </div>
  );
}
