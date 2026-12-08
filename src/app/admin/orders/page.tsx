import Link from "next/link";
import { getAdminOrders } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  // Opens on Pending orders by default as required
  const activeStatus = sp.status || "PENDING";
  const search = sp.search || "";
  const page = Math.max(1, Number(sp.page) || 1);

  const result = await getAdminOrders({
    status: activeStatus,
    search,
    page,
    limit: 15,
  });

  const buildUrl = (paramsObj: {
    status?: string;
    search?: string;
    page?: number;
  }) => {
    const params = new URLSearchParams();
    params.set("status", paramsObj.status ?? activeStatus);
    if (paramsObj.search ?? search) {
      params.set("search", (paramsObj.search ?? search).trim());
    }
    if (paramsObj.page && paramsObj.page > 1) {
      params.set("page", String(paramsObj.page));
    }
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Orders</h1>
          <p className="text-sm text-slate-600">
            Showing {result.orders.length} of {result.total} orders
          </p>
        </div>

        <form method="GET" action="/admin/orders" className="flex gap-2">
          <input type="hidden" name="status" value={activeStatus} />
          <input
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            aria-label="Search orders"
            className="w-64 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = activeStatus === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildUrl({ status: tab.key, page: 1 })}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {result.orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No orders found for status &ldquo;{activeStatus}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order Number</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.orders.map((order) => {
                  const customer =
                    typeof order.user === "string"
                      ? { name: order.user, email: "" }
                      : order.user;
                  const itemsCount = order.items.reduce(
                    (s, i) => s + i.quantity,
                    0
                  );

                  return (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">
                          {customer.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {customer.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{itemsCount}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          View / Update
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {result.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">
            Page {result.page} of {result.totalPages}
          </p>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={buildUrl({ page: result.page - 1 })}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Previous
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={buildUrl({ page: result.page + 1 })}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
