import type { OrderStatus, UserRole } from "@/types";

export const RETURN_WINDOW_DAYS = 7;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
  RETURN_REJECTED: "Return Rejected",
};

export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: UserRole[];
  requiresReason: boolean;
  label: string;
}

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Confirm Order" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Order" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order" },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Mark Shipped" },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, label: "Reject Order" },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, label: "Cancel Order" },
  ],
  SHIPPED: [
    { to: "DELIVERED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Mark Delivered" },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      label: "Request Return",
    },
  ],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"], requiresReason: false, label: "Approve Return" },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return TERMINAL_ORDER_STATUSES.includes(status);
}

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  now: Date = new Date()
): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = typeof deliveredAt === "string" ? new Date(deliveredAt) : deliveredAt;
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = now.getTime() - deliveredDate.getTime();
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxMs;
}

export function getAllowedNextStatuses(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ORDER_STATUS_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED") {
      return isWithinReturnWindow(deliveredAt);
    }
    return true;
  });
}

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): { allowed: boolean; requiresReason: boolean; reason?: string } {
  const rules = ORDER_STATUS_TRANSITIONS[from] ?? [];
  const match = rules.find((r) => r.to === to);

  if (!match) {
    return {
      allowed: false,
      requiresReason: false,
      reason: `Cannot transition order from ${from} to ${to}.`,
    };
  }

  if (!match.allowedRoles.includes(role)) {
    return {
      allowed: false,
      requiresReason: match.requiresReason,
      reason: `Role ${role} is not permitted to transition order from ${from} to ${to}.`,
    };
  }

  if (to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      allowed: false,
      requiresReason: true,
      reason: `Return window of ${RETURN_WINDOW_DAYS} days has expired.`,
    };
  }

  return { allowed: true, requiresReason: match.requiresReason };
}

export function shouldRestoreStockOnTransition(to: OrderStatus): boolean {
  return to === "CANCELLED" || to === "REJECTED" || to === "RETURNED";
}
