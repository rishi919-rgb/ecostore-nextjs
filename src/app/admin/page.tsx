import { Suspense } from "react";
import Link from "next/link";
import { getAdminOrderAndCatalogStats } from "@/lib/services/stats.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import AdminRevenueSection from "@/components/admin/AdminRevenueSection";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminOrderAndCatalogStats();

  const orderCards = [
    { label: "Total Orders", value: stats.orderStats.totalOrders, tone: "text-slate-900" },
    { label: "Pending Orders", value: stats.orderStats.pendingOrders, tone: "text-amber-600" },
    { label: "In Progress (Confirmed / Shipped)", value: stats.orderStats.inProgressOrders, tone: "text-blue-600" },
    { label: "Delivered Orders", value: stats.orderStats.deliveredOrders, tone: "text-emerald-600" },
    { label: "Cancelled / Rejected", value: stats.orderStats.cancelledRejectedOrders, tone: "text-rose-600" },
    { label: "Return Requests Pending", value: stats.orderStats.returnRequestsOrders, tone: "text-orange-600" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">
            Real-time order metrics, revenue ledger, and inventory alerts
          </p>
        </div>

        <div className="flex gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
            <span className="text-slate-500">Active Products: </span>
            <span className="font-bold text-slate-900">
              {stats.totalProducts}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm">
            <span className="text-slate-500">Customers: </span>
            <span className="font-bold text-slate-900">
              {stats.totalCustomers}
            </span>
          </div>
        </div>
      </div>

      {/* Order Statistics */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Order Statistics</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {orderCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <p className={`mt-2 text-3xl font-extrabold ${card.tone}`}>
                {card.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Revenue Ledger inside Suspense */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        }
      >
        <AdminRevenueSection />
      </Suspense>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage All Orders
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => {
                    const customerName =
                      typeof order.user === "string"
                        ? order.user
                        : order.user.name;
                    return (
                      <tr key={order._id}>
                        <td className="py-2.5 pr-3 font-medium">
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="text-indigo-600 hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600">
                          {customerName}
                        </td>
                        <td className="py-2.5 pr-3 font-semibold">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="py-2.5">
                          <OrderStatusBadge status={order.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Products */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Low-Stock Products (&le; 5 left)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage Products
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">
              All active products have healthy stock levels.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${product._id}/edit`}
                      className="block truncate font-medium text-slate-900 hover:text-indigo-600"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {product.category} &bull; {formatCurrency(product.price)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      product.stock === 0
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
