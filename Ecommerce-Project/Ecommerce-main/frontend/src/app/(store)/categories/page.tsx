import Link from "next/link";
import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import { Reveal } from "@/components/motion/LusionMotion";
import { getProductFilterFacets } from "@/backend/services/product.service";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Departments & Labels",
};

export default async function CategoriesPage() {
  const facets = await getProductFilterFacets().catch(() => ({
    categories: [],
    brands: [],
  }));

  return (
    <Container className="py-12">
      <Reveal>
        <div className="mb-10 border-b border-[var(--border)] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
            Thread &amp; Form Directory
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
            Shop by Department
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Explore all silhouettes, weaves, and contemporary Indian labels.
          </p>
        </div>
      </Reveal>

      {facets.categories.length === 0 ? (
        <div className="rounded-lg border border-[var(--border)] bg-white p-10 text-center text-sm text-[var(--muted)]">
          No categories found yet. Run the seed script or add products from the admin panel.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {facets.categories.map((cat, idx) => (
            <Reveal key={cat.name} delay={idx * 60}>
              <div className="h-full rounded-lg border border-[var(--border)] bg-white p-6 transition-colors hover:border-[var(--border-strong)]">
                <Link
                  href={`/categories/${cat.name}`}
                  className="font-editorial text-2xl font-semibold capitalize text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
                >
                  {cat.name}
                </Link>
                <ul className="mt-4 space-y-2 border-t border-[var(--border)] pt-4">
                  {cat.subCategories.map((sub) => (
                    <li key={sub}>
                      <Link
                        href={`/categories/${cat.name}/${sub}`}
                        className="text-sm capitalize text-[var(--muted)] transition-colors hover:text-[var(--primary)]"
                      >
                        {sub} →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      )}

      {facets.brands.length > 0 && (
        <Reveal delay={120}>
          <div className="mt-14 border-t border-[var(--border)] pt-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
              House Roster
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
              Curated Labels
            </h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {facets.brands.map((brand) => (
                <Link
                  key={brand}
                  href={`/products?brand=${encodeURIComponent(brand)}`}
                  className="rounded-md border border-[var(--border)] bg-white px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      )}
    </Container>
  );
}
