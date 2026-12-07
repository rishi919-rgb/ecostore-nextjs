import { ORDER_STATUS_META } from "@/lib/order-status";
import type { StatusHistoryItemDTO } from "@/types";

export default function OrderTimeline({
  history,
}: {
  history: StatusHistoryItemDTO[];
}) {
  return (
    <div className="space-y-4">
      {history.map((entry, idx) => {
        const meta = ORDER_STATUS_META[entry.status];
        return (
          <div
            key={`${entry.status}-${entry.changedAt}-${idx}`}
            className="relative flex gap-4 pb-4 last:pb-0"
          >
            {idx !== history.length - 1 && (
              <div className="absolute left-2.5 top-6 h-full w-0.5 bg-slate-200" />
            )}
            <div className="mt-1 h-5 w-5 shrink-0 rounded-full border-2 border-emerald-600 bg-white" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {meta?.label || entry.status}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(entry.changedAt).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-slate-500">Updated by: {entry.role}</p>
              {entry.note && (
                <p className="mt-1 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-700">
                  Note: {entry.note}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
