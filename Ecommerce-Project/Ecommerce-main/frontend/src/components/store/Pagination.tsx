import Link from "next/link";

function getPageItems(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const pages = new Set<number>([1, total, current]);
  if (current - 1 >= 1) pages.add(current - 1);
  if (current + 1 <= total) pages.add(current + 1);

  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  } else if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }

  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result: Array<number | "ellipsis"> = [];
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    const prev = sorted[i - 1];
    if (prev !== undefined && p - prev > 1) {
      if (p - prev === 2) {
        result.push(prev + 1);
      } else {
        result.push("ellipsis");
      }
    }
    result.push(p);
  }
  return result;
}

export default function Pagination({
  page,
  totalPages,
  basePath = "/products",
  searchParams = {},
}: {
  page: number;
  totalPages: number;
  basePath?: string;
  searchParams?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  function buildHref(targetPage: number) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (v && k !== "page") params.set(k, v);
    }
    params.set("page", String(targetPage));
    return `${basePath}?${params.toString()}`;
  }

  const items = getPageItems(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-7 sm:flex-row"
    >
      <p className="tabular-nums text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
        Page {page} of {totalPages}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {page > 1 ? (
          <Link
            href={buildHref(page - 1)}
            className="inline-flex h-9 items-center rounded-md border border-[var(--border)] bg-white px-3 text-xs font-medium uppercase tracking-[0.1em] text-[var(--foreground)] transition-colors hover:border-[var(--foreground)]"
          >
            &larr; Prev
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-9 items-center rounded-md border border-[var(--border)]/60 bg-white/50 px-3 text-xs font-medium uppercase tracking-[0.1em] text-[var(--muted)]/50"
          >
            &larr; Prev
          </span>
        )}

        {items.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="inline-flex h-9 w-7 items-center justify-center text-sm text-[var(--muted)]"
            >
              &hellip;
            </span>
          ) : (
            <Link
              key={item}
              href={buildHref(item)}
              aria-current={item === page ? "page" : undefined}
              className={`inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-md px-2.5 tabular-nums text-sm font-medium transition-colors ${
                item === page
                  ? "border border-[var(--primary)] bg-[var(--primary)] !text-white"
                  : "border border-transparent text-[var(--foreground)] hover:border-[var(--border)] hover:bg-white"
              }`}
            >
              {item}
            </Link>
          )
        )}

        {page < totalPages ? (
          <Link
            href={buildHref(page + 1)}
            className="inline-flex h-9 items-center rounded-md border border-[var(--border)] bg-white px-3 text-xs font-medium uppercase tracking-[0.1em] text-[var(--foreground)] transition-colors hover:border-[var(--foreground)]"
          >
            Next &rarr;
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-9 items-center rounded-md border border-[var(--border)]/60 bg-white/50 px-3 text-xs font-medium uppercase tracking-[0.1em] text-[var(--muted)]/50"
          >
            Next &rarr;
          </span>
        )}
      </div>
    </nav>
  );
}
