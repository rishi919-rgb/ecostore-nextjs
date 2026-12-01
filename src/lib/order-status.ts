import type { OrderStatus, UserRole } from "@/types";

export const RETURN_WINDOW_DAYS = 7;

export type TransitionRule = {
  to: OrderStatus;
  roles: UserRole[];
  label: string;
  requiresNote: boolean;
  variant: "primary" | "danger" | "warning";
};

export const ALLOWED_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      roles: ["ADMIN"],
      label: "Confirm Order",
      requiresNote: false,
      variant: "primary",
    },
    {
      to: "REJECTED",
      roles: ["ADMIN"],
      label: "Reject Order",
      requiresNote: true,
      variant: "danger",
    },
    {
      to: "CANCELLED",
      roles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresNote: true,
      variant: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      roles: ["ADMIN"],
      label: "Mark Shipped",
      requiresNote: false,
      variant: "primary",
    },
    {
      to: "REJECTED",
      roles: ["ADMIN"],
      label: "Reject Order",
      requiresNote: true,
      variant: "danger",
    },
    {
      to: "CANCELLED",
      roles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresNote: true,
      variant: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      roles: ["ADMIN"],
      label: "Mark Delivered",
      requiresNote: false,
      variant: "primary",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      roles: ["USER"],
      label: "Request Return",
      requiresNote: true,
      variant: "warning",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      roles: ["ADMIN"],
      label: "Approve Return",
      requiresNote: true,
      variant: "primary",
    },
    {
      to: "RETURN_REJECTED",
      roles: ["ADMIN"],
      label: "Reject Return",
      requiresNote: true,
      variant: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const STOCK_RESTORE_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export function isWithinReturnWindow(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredTime = new Date(deliveredAt).getTime();
  if (Number.isNaN(deliveredTime)) return false;
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - deliveredTime <= maxMs;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.roles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt);
    }
    return true;
  });
}

export function validateStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): { ok: boolean; error?: string; requiresNote?: boolean } {
  const rules = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  const matching = rules.find((r) => r.to === nextStatus);

  if (!matching) {
    return {
      ok: false,
      error: `Invalid status transition from ${currentStatus} to ${nextStatus}.`,
    };
  }

  if (!matching.roles.includes(role)) {
    return {
      ok: false,
      error: `Role ${role} is not allowed to transition an order from ${currentStatus} to ${nextStatus}.`,
    };
  }

  if (nextStatus === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      ok: false,
      error: `Return window of ${RETURN_WINDOW_DAYS} days after delivery has expired.`,
    };
  }

  return { ok: true, requiresNote: matching.requiresNote };
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
  },
  RETURNED: {
    label: "Returned",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
  },
};
