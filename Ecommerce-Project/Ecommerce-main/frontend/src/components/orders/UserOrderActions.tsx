"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAllowedNextStatuses } from "@/backend/lib/order-status";
import { userOrderTransitionAction } from "@/backend/actions/order.actions";
import type { OrderStatus } from "@/types";
import Button from "@/components/ui/Button";

export default function UserOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string | null;
}) {
  const router = useRouter();
  const allowed = getAllowedNextStatuses(currentStatus, "USER", deliveredAt);
  const [activeTarget, setActiveTarget] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (allowed.length === 0) return null;

  async function handleConfirm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeTarget) return;
    setError("");
    if (reason.trim().length < 3) {
      setError("Please provide a reason (at least 3 characters).");
      return;
    }

    setPending(true);
    const res = await userOrderTransitionAction(orderId, activeTarget, reason.trim());
    setPending(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setActiveTarget(null);
    setReason("");
    router.refresh();
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Order Actions</h2>
          <p className="text-xs text-[var(--muted)]">
            {currentStatus === "DELIVERED"
              ? "Eligible for return within 7 days of delivery."
              : "You can cancel this order before it ships."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {allowed.map((rule) => (
            <Button
              key={rule.to}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveTarget(rule.to);
                setError("");
              }}
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              {rule.label}
            </Button>
          ))}
        </div>
      </div>

      {activeTarget && (
        <form
          onSubmit={handleConfirm}
          className="mt-4 space-y-3 border-t border-[var(--border)] pt-4"
        >
          <label htmlFor="order-action-reason" className="block text-sm font-medium">
            Reason for{" "}
            {activeTarget === "CANCELLED" ? "cancellation" : "return request"}
          </label>
          <textarea
            id="order-action-reason"
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Please share a short reason..."
            className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
          />
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Submitting..." : "Confirm"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setActiveTarget(null);
                setReason("");
                setError("");
              }}
            >
              Keep Order
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
