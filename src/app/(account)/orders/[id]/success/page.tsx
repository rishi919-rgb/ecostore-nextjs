import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import ClearCartOnSuccess from "@/components/orders/ClearCartOnSuccess";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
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
    <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm space-y-6">
      <ClearCartOnSuccess />

      <div className="flex flex-col items-center text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">
          Order Placed Successfully!
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Order Number:{" "}
          <span className="font-bold text-slate-900">{order.orderNumber}</span>
        </p>
        <div className="mt-2">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 border-y border-slate-100 py-6 md:grid-cols-2">
        <div>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Shipping To
          </h2>
          <p className="font-semibold text-slate-900">
            {order.shippingAddress.fullName}
          </p>
          <p className="text-sm text-slate-600">
            {order.shippingAddress.addressLine}
          </p>
          <p className="text-sm text-slate-600">
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="text-sm text-slate-600">
            Phone: {order.shippingAddress.phone}
          </p>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Items ({order.items.length})
          </h2>
          <ul className="space-y-2 text-sm">
            {order.items.map((item, idx) => (
              <li
                key={`${item.product}-${idx}`}
                className="flex justify-between text-slate-700"
              >
                <span className="truncate pr-2">
                  {item.name} ({item.variant}) &times; {item.quantity}
                </span>
                <span className="shrink-0 font-semibold">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
            <span>Total (COD)</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
