import Link from "next/link";
import { Star } from "lucide-react";
import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { User } from "@/models/User";
import { Product } from "@/models/Product";
import DeleteReviewButton from "@/components/admin/DeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();
  void User.modelName;
  void Product.modelName;

  const reviews = await Review.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Product Reviews</h1>
        <p className="text-sm text-slate-600">
          Moderate customer reviews across the store
        </p>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reviews.map((rev) => {
                  const prod = rev.product as unknown as {
                    _id?: unknown;
                    name?: string;
                  } | null;
                  const usr = rev.user as unknown as {
                    name?: string;
                    email?: string;
                  } | null;
                  const prodId = prod?._id ? String(prod._id) : "";

                  return (
                    <tr key={String(rev._id)} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium">
                        {prodId ? (
                          <Link
                            href={`/products/${prodId}`}
                            className="text-indigo-600 hover:underline"
                          >
                            {prod?.name || "Product"}
                          </Link>
                        ) : (
                          "Deleted Product"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">
                          {usr?.name || "User"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {usr?.email || ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}
                        </span>
                      </td>
                      <td className="max-w-xs px-4 py-3 text-slate-600">
                        <p className="line-clamp-2">{rev.comment}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <DeleteReviewButton
                          reviewId={String(rev._id)}
                          productId={prodId}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
