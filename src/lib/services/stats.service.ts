import { connectToDatabase } from "@/lib/mongodb";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

export async function getAdminOrderAndCatalogStats() {
  await connectToDatabase();

  const [statusCountsRaw, totalProducts, totalCustomers, recentOrdersRaw, lowStockRaw] =
    await Promise.all([
      Order.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Product.countDocuments({ isActive: true }),
      User.countDocuments({ role: "USER" }),
      Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Product.find({ isActive: true, stock: { $lte: 5 } })
        .sort({ stock: 1, updatedAt: -1 })
        .limit(8)
        .lean(),
    ]);

  const statusMap = new Map<string, number>(
    statusCountsRaw.map((r) => [r._id as string, Number(r.count)])
  );

  const countOf = (status: string) => statusMap.get(status) ?? 0;
  const totalOrders = Array.from(statusMap.values()).reduce((a, b) => a + b, 0);

  return {
    orderStats: {
      totalOrders,
      pendingOrders: countOf("PENDING"),
      inProgressOrders: countOf("CONFIRMED") + countOf("SHIPPED"),
      deliveredOrders: countOf("DELIVERED"),
      cancelledRejectedOrders: countOf("CANCELLED") + countOf("REJECTED"),
      returnRequestsOrders: countOf("RETURN_REQUESTED"),
    },
    totalProducts,
    totalCustomers,
    recentOrders: recentOrdersRaw.map((o) => serializeOrder(o)),
    lowStockProducts: lowStockRaw.map((p) => serializeProduct(p)),
  };
}

export async function getAdminRevenueStats() {
  await connectToDatabase();
  const ranges = getRevenueDateRanges();

  const sevenDaysAgo = new Date(ranges.today.start);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [facetResult] = await RevenueEntry.aggregate([
    {
      $facet: {
        today: [
          {
            $match: {
              createdAt: { $gte: ranges.today.start, $lte: ranges.today.end },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        yesterday: [
          {
            $match: {
              createdAt: {
                $gte: ranges.yesterday.start,
                $lt: ranges.yesterday.end,
              },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        thisWeek: [
          {
            $match: {
              createdAt: {
                $gte: ranges.thisWeek.start,
                $lte: ranges.thisWeek.end,
              },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        lastWeek: [
          {
            $match: {
              createdAt: {
                $gte: ranges.lastWeek.start,
                $lt: ranges.lastWeek.end,
              },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        thisMonth: [
          {
            $match: {
              createdAt: {
                $gte: ranges.thisMonth.start,
                $lte: ranges.thisMonth.end,
              },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        totalRevenue: [
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ],
        dailyLast7Days: [
          { $match: { createdAt: { $gte: sevenDaysAgo } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
              },
              amount: { $sum: "$amount" },
            },
          },
          { $sort: { _id: 1 } },
        ],
      },
    },
  ]);

  const extractTotal = (arr?: { total: number }[]) =>
    arr && arr.length > 0 ? Number(Number(arr[0].total).toFixed(2)) : 0;

  return {
    today: extractTotal(facetResult?.today),
    yesterday: extractTotal(facetResult?.yesterday),
    thisWeek: extractTotal(facetResult?.thisWeek),
    lastWeek: extractTotal(facetResult?.lastWeek),
    thisMonth: extractTotal(facetResult?.thisMonth),
    totalRevenue: extractTotal(facetResult?.totalRevenue),
    dailyLast7Days: (facetResult?.dailyLast7Days ?? []).map(
      (d: { _id: string; amount: number }) => ({
        date: d._id,
        amount: Number(Number(d.amount).toFixed(2)),
      })
    ),
  };
}
