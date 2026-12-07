import { Suspense } from "react";
import Container from "@/components/ui/Container";
import ProductFiltersSidebar from "@/components/store/ProductFiltersSidebar";
import { getProductFilterFacets } from "@/backend/services/product.service";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const facets = await getProductFilterFacets().catch(() => ({
    categories: [],
    brands: [],
  }));

  return (
    <Container className="py-10">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-xl border border-[var(--border)] bg-gray-100" />
          }
        >
          <ProductFiltersSidebar
            categories={facets.categories}
            brands={facets.brands}
          />
        </Suspense>

        <div className="min-w-0">{children}</div>
      </div>
    </Container>
  );
}
