import { Suspense } from "react";
import type { Metadata } from "next";
import { getProducts } from "@/backend/services/product.service";
import ProductCard from "@/components/store/ProductCard";
import ProductSortBar from "@/components/store/ProductSortBar";
import Pagination from "@/components/store/Pagination";
import { Reveal } from "@/components/motion/LusionMotion";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Products",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;

  const data = await getProducts({
    search: params.search,
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    minPrice,
    maxPrice,
    sort: params.sort,
    page,
    limit: 9,
  });

  return (
    <div>
      <div className="mb-6 border-b border-[var(--border)] pb-5">
        <p className="text-xs text-[var(--muted)]">
          Home / Catalog
          {params.category ? ` / ${params.category}` : ""}
        </p>
        <h1 className="mt-1.5 text-3xl font-semibold tracking-tight sm:text-4xl">
          {params.category
            ? `${params.category.charAt(0).toUpperCase()}${params.category.slice(1)}${
                params.subCategory ? ` — ${params.subCategory}` : ""
              }`
            : "Thread & Form Catalog"}
        </h1>
        <p className="mt-1 tabular-nums text-sm text-[var(--muted)]">
          Showing {data.products.length} of {data.total} curated pieces
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mb-6 h-16 animate-pulse rounded-xl bg-gray-100" />
        }
      >
        <ProductSortBar total={data.total} />
      </Suspense>

      {data.products.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-white p-12 text-center">
          <p className="text-base font-medium">No products matched your filters.</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Try clearing a filter or searching for another term.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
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
        basePath="/products"
        searchParams={params}
      />
    </div>
  );
}
