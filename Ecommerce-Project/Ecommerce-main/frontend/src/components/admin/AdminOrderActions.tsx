"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAllowedNextStatuses, type TransitionRule } from "@/backend/lib/order-status";
import { adminOrderTransitionAction } from "@/backend/actions/order.actions";
import type { OrderStatus } from "@/types";
import Button from "@/components/ui/Button";

export default function AdminOrderActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const allowed = getAllowedNextStatuses(currentStatus, "ADMIN");
  const [pendingRule, setPendingRule] = useState<TransitionRule | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (allowed.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        This order is in a terminal state (<strong>{currentStatus}</strong>). No further transitions are allowed.
      </div>
    );
  }

  async function executeTransition(rule: TransitionRule, reasonText?: string) {
    setError("");
    if (rule.requiresReason && (!reasonText || reasonText.trim().length < 3)) {
      setError("Please provide a reason (at least 3 characters).");
      return;
    }

    setLoading(true);
    const res = await adminOrderTransitionAction(orderId, rule.to, reasonText?.trim());
    setLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setPendingRule(null);
    setNote("");
    router.refresh();
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Manage Order Status</h2>
          <p className="text-xs text-slate-500">
            Only valid transitions from {currentStatus} are shown.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {allowed.map((rule) => {
            const isDestructive =
              rule.to === "REJECTED" ||
              rule.to === "CANCELLED" ||
              rule.to === "RETURN_REJECTED";
            return (
              <Button
                key={rule.to}
                type="button"
                variant={isDestructive ? "outline" : "primary"}
                size="sm"
                disabled={loading}
                className={
                  isDestructive
                    ? "rounded-lg border-red-200 text-red-700 hover:bg-red-50"
                    : "rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                }
                onClick={() => {
                  if (rule.requiresReason) {
                    setPendingRule(rule);
                    setError("");
                  } else {
                    executeTransition(rule);
                  }
                }}
              >
                {rule.label}
              </Button>
            );
          })}
        </div>
      </div>

      {error && !pendingRule && (
        <p role="alert" className="mt-3 text-xs text-red-600">
          {error}
        </p>
      )}

      {pendingRule && (
        <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
          <label htmlFor="admin-order-reason" className="block text-sm font-medium">
            Reason for {pendingRule.label}
          </label>
          <textarea
            id="admin-order-reason"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Enter a short explanation..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              disabled={loading}
              className="rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              onClick={() => executeTransition(pendingRule, note)}
            >
              {loading ? "Updating..." : `Confirm ${pendingRule.label}`}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setPendingRule(null);
                setNote("");
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
