import Link from "next/link";
import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import ProductCard from "@/components/store/ProductCard";
import Pagination from "@/components/store/Pagination";
import { Reveal } from "@/components/motion/LusionMotion";
import {
  getProductFilterFacets,
  getProducts,
} from "@/backend/services/product.service";

export const revalidate = 60;

function formatLabel(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = slug[0] ? formatLabel(decodeURIComponent(slug[0])) : "Department";
  const subCategory = slug[1] ? formatLabel(decodeURIComponent(slug[1])) : "";
  return {
    title: subCategory ? `${subCategory} — ${category}` : category,
  };
}

export default async function CategorySlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = decodeURIComponent(slug[0] ?? "").toLowerCase();
  const subCategory = slug[1] ? decodeURIComponent(slug[1]).toLowerCase() : undefined;
  const page = Number(sp.page) || 1;

  const [data, facets] = await Promise.all([
    getProducts({
      category,
      subCategory,
      sort: sp.sort,
      page,
      limit: 12,
    }),
    getProductFilterFacets().catch(() => ({ categories: [], brands: [] })),
  ]);

  const activeCategory = facets.categories.find(
    (c) => c.name.toLowerCase() === category
  );
  const basePath = subCategory
    ? `/categories/${encodeURIComponent(category)}/${encodeURIComponent(subCategory)}`
    : `/categories/${encodeURIComponent(category)}`;

  return (
    <Container className="py-12">
      <Reveal>
        <div className="mb-8 border-b border-[var(--border)] pb-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]"
          >
            <Link href="/" className="hover:text-[var(--primary)]">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-[var(--primary)]">
              Departments
            </Link>
            <span>/</span>
            {subCategory ? (
              <>
                <Link
                  href={`/categories/${encodeURIComponent(category)}`}
                  className="capitalize hover:text-[var(--primary)]"
                >
                  {category}
                </Link>
                <span>/</span>
                <span className="font-medium capitalize text-[var(--foreground)]">
                  {subCategory}
                </span>
              </>
            ) : (
              <span className="font-medium capitalize text-[var(--foreground)]">
                {category}
              </span>
            )}
          </nav>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
                Curated Department
              </p>
              <h1 className="mt-1 font-editorial text-3xl font-semibold capitalize tracking-tight sm:text-4xl">
                {subCategory ? `${category} — ${subCategory}` : category}
              </h1>
            </div>
            <p className="tabular-nums text-sm text-[var(--muted)]">
              {data.total} {data.total === 1 ? "piece" : "pieces"} available
            </p>
          </div>

          {activeCategory && activeCategory.subCategories.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href={`/categories/${encodeURIComponent(category)}`}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  !subCategory
                    ? "border-[var(--primary)] bg-[var(--primary)] !text-white"
                    : "border-[var(--border)] bg-white text-[var(--foreground)] hover:border-[var(--primary)]"
                }`}
              >
                All {category}
              </Link>
              {activeCategory.subCategories.map((sub) => {
                const isActive = sub.toLowerCase() === subCategory;
                return (
                  <Link
                    key={sub}
                    href={`/categories/${encodeURIComponent(category)}/${encodeURIComponent(sub)}`}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                      isActive
                        ? "border-[var(--primary)] bg-[var(--primary)] !text-white"
                        : "border-[var(--border)] bg-white text-[var(--foreground)] hover:border-[var(--primary)]"
                    }`}
                  >
                    {sub}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </Reveal>

      {data.products.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-12 text-center">
          <p className="font-editorial text-xl font-semibold">
            No pieces found in this department
          </p>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Explore another department or browse the full Thread &amp; Form catalog.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/categories"
              className="rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] hover:border-[var(--foreground)]"
            >
              All Departments
            </Link>
            <Link
              href="/products"
              className="rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] !text-white hover:opacity-90"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.products.map((product, idx) => (
            <Reveal key={product._id} delay={(idx % 3) * 70} scale>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        basePath={basePath}
        searchParams={sp}
      />
    </Container>
  );
}
