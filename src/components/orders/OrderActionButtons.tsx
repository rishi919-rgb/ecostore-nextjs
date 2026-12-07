"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getAllowedTransitions, type TransitionRule } from "@/lib/order-status";
import {
  adminUpdateOrderStatusAction,
  updateUserOrderStatusAction,
} from "@/actions/order.actions";
import type { OrderStatus, UserRole } from "@/types";

export default function OrderActionButtons({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedRule, setSelectedRule] = useState<TransitionRule | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const allowed = getAllowedTransitions(currentStatus, role, deliveredAt);

  if (allowed.length === 0) {
    return (
      <p className="text-xs text-slate-500">
        No actions available for the current status.
      </p>
    );
  }

  const executeTransition = (rule: TransitionRule, reasonText: string) => {
    setError("");
    setMessage("");

    startTransition(async () => {
      const actionFn =
        role === "ADMIN"
          ? adminUpdateOrderStatusAction
          : updateUserOrderStatusAction;

      const res = await actionFn(orderId, rule.to, reasonText);
      if (!res.success) {
        setError(res.message);
        return;
      }
      setSelectedRule(null);
      setNote("");
      setMessage(res.message);
      router.refresh();
    });
  };

  const handleButtonClick = (rule: TransitionRule) => {
    setError("");
    setMessage("");
    if (rule.requiresNote) {
      setSelectedRule(rule);
      setNote("");
    } else {
      if (
        window.confirm(`Are you sure you want to mark this order as ${rule.to}?`)
      ) {
        executeTransition(rule, "");
      }
    }
  };

  const handleConfirmWithNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRule) return;
    if (note.trim().length < 3) {
      setError("Please enter a short reason (at least 3 characters).");
      return;
    }
    executeTransition(selectedRule, note.trim());
  };

  const btnStyle = (variant: TransitionRule["variant"]) => {
    switch (variant) {
      case "danger":
        return "bg-rose-600 text-white hover:bg-rose-700";
      case "warning":
        return "bg-amber-600 text-white hover:bg-amber-700";
      default:
        return "bg-emerald-600 text-white hover:bg-emerald-700";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {allowed.map((rule) => (
          <button
            key={rule.to}
            type="button"
            disabled={isPending}
            onClick={() => handleButtonClick(rule)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${btnStyle(
              rule.variant
            )}`}
          >
            {rule.label}
          </button>
        ))}
      </div>

      {selectedRule && (
        <form
          onSubmit={handleConfirmWithNote}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {selectedRule.label}
          </p>
          <div>
            <label
              htmlFor="status-reason"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Reason (required)
            </label>
            <textarea
              id="status-reason"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Please enter a short reason..."
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-50 ${btnStyle(
                selectedRule.variant
              )}`}
            >
              {isPending ? "Updating..." : "Confirm Action"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRule(null);
                setNote("");
                setError("");
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700"
        >
          {message}
        </p>
      )}
    </div>
  );
}
