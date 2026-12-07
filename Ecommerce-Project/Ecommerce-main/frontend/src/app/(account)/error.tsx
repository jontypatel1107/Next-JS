"use client";

import Button from "@/components/ui/Button";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <h2 className="text-lg font-semibold text-red-900">Something went wrong</h2>
      <p className="mt-1 text-sm text-red-700">
        We couldn&apos;t load your account information. Please try again.
      </p>
      <div className="mt-4">
        <Button type="button" onClick={reset}>
          Retry
        </Button>
      </div>
    </div>
  );
}
