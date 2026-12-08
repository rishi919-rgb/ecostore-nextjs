import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getOrderById } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderTimeline from "@/components/orders/OrderTimeline";
import OrderActionButtons from "@/components/orders/OrderActionButtons";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const customer =
    typeof order.user === "string"
      ? { name: "Customer", email: order.user }
      : order.user;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Orders
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      {/* Customer & Shipping */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Customer &amp; Shipping
          </h2>
          <p className="text-sm font-semibold text-slate-900">{customer.name}</p>
          <p className="text-xs text-slate-500">{customer.email}</p>
          <div className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
            <p className="font-medium text-slate-800">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-2 text-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">
            Order Totals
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
            <span>Total ({order.paymentMethod})</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Admin Status Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-base font-bold text-slate-900">
          Update Order Status
        </h2>
        <OrderActionButtons
          orderId={order._id}
          currentStatus={order.status}
          role="ADMIN"
          deliveredAt={order.deliveredAt}
        />
      </div>

      {/* Items */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-slate-900">Items</h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <div
              key={`${item.product}-${idx}`}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-12 w-12 rounded-lg bg-slate-100 object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Variant: {item.variant} &bull; Qty: {item.quantity} &bull;{" "}
                    {formatCurrency(item.price)}
                  </p>
                </div>
              </div>
              <span className="font-bold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Status Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-slate-900">
          Status History
        </h2>
        <OrderTimeline history={order.statusHistory} />
      </div>
    </div>
  );
}
