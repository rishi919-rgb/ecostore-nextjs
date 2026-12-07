import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderTimeline from "@/components/orders/OrderTimeline";
import OrderActionButtons from "@/components/orders/OrderActionButtons";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;

  const order = await getOrderById(id);
  if (!order) {
    notFound();
  }

  const ownerId = typeof order.user === "string" ? order.user : order.user._id;
  if (ownerId !== user.id && user.role !== "ADMIN") {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/orders"
            className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Orders
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      {/* Items */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-slate-900">Order Items</h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <div
              key={`${item.product}-${item.variant}-${idx}`}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 rounded-lg bg-slate-100 object-cover"
                />
                <div>
                  <Link
                    href={`/products/${item.product}`}
                    className="text-sm font-semibold text-slate-900 hover:text-emerald-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    Variant: {item.variant} &bull; Qty: {item.quantity} &bull;{" "}
                    {formatCurrency(item.price)} each
                  </p>
                </div>
              </div>

              <span className="text-sm font-bold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Totals & Address */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Shipping Address
          </h2>
          <p className="text-sm font-semibold text-slate-800">
            {order.shippingAddress.fullName}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {order.shippingAddress.addressLine}
          </p>
          <p className="text-sm text-slate-600">
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Phone: {order.shippingAddress.phone}
          </p>
          <p className="mt-3 text-xs font-medium text-emerald-700">
            Payment Method: Cash on Delivery (COD)
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2 text-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Payment Summary
          </h2>
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping Fee</span>
            <span>
              {order.shippingFee === 0
                ? "Free"
                : formatCurrency(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-base font-bold text-slate-900">
          Order Actions
        </h2>
        <OrderActionButtons
          orderId={order._id}
          currentStatus={order.status}
          role="USER"
          deliveredAt={order.deliveredAt}
        />
      </div>

      {/* Status Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Status Timeline
        </h2>
        <OrderTimeline history={order.statusHistory} />
      </div>
    </div>
  );
}
