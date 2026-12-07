"use client";

import Button from "@/components/ui/Button";

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <h2 className="text-lg font-semibold text-red-900">
        Unable to load products
      </h2>
      <p className="mt-1 text-sm text-red-700">
        Something went wrong while fetching the catalog. Please try again.
      </p>
      <div className="mt-4">
        <Button type="button" onClick={reset}>
          Retry
        </Button>
      </div>
    </div>
  );
}
