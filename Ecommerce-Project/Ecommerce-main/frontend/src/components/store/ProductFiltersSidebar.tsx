"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, ChevronDown } from "lucide-react";
import Button from "@/components/ui/Button";

interface CategoryFacet {
  name: string;
  subCategories: string[];
}

export default function ProductFiltersSidebar({
  categories,
  brands,
}: {
  categories: CategoryFacet[];
  brands: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") ?? "";
  const activeSubCategory = searchParams.get("subCategory") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  function updateFilters(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page");
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function applyPriceFilter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateFilters({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function clearAll() {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  }

  return (
    <aside className="rounded-xl border border-[var(--border)] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider lg:pointer-events-none"
          aria-expanded={mobileOpen}
        >
          <SlidersHorizontal size={16} className="lg:hidden" />
          <span>Filters</span>
          <ChevronDown
            size={16}
            className={`transition-transform lg:hidden ${mobileOpen ? "rotate-180" : ""}`}
          />
        </button>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-medium text-[var(--primary)] hover:underline"
        >
          Clear All
        </button>
      </div>

      <div className={`${mobileOpen ? "mt-5 block" : "hidden"} space-y-6 lg:mt-6 lg:block`}>

      {/* Categories & Subcategories */}
      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Categories
        </h3>
        <ul className="space-y-1.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => updateFilters({ category: null, subCategory: null })}
              className={`w-full rounded-md px-2 py-1 text-left capitalize transition ${
                !activeCategory
                  ? "bg-[var(--primary)]/10 font-semibold text-[var(--primary)]"
                  : "hover:bg-[var(--secondary)]"
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => {
            const isCatActive = activeCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <li key={cat.name}>
                <button
                  type="button"
                  onClick={() =>
                    updateFilters({
                      category: isCatActive ? null : cat.name,
                      subCategory: null,
                    })
                  }
                  className={`w-full rounded-md px-2 py-1 text-left capitalize transition ${
                    isCatActive && !activeSubCategory
                      ? "bg-[var(--primary)]/10 font-semibold text-[var(--primary)]"
                      : "hover:bg-[var(--secondary)]"
                  }`}
                >
                  {cat.name}
                </button>
                {cat.subCategories.length > 0 && (
                  <ul className="ml-3 mt-1 space-y-1 border-l border-[var(--border)] pl-2.5">
                    {cat.subCategories.map((sub) => {
                      const isSubActive =
                        isCatActive && activeSubCategory.toLowerCase() === sub.toLowerCase();
                      return (
                        <li key={sub}>
                          <button
                            type="button"
                            onClick={() =>
                              updateFilters({
                                category: cat.name,
                                subCategory: isSubActive ? null : sub,
                              })
                            }
                            className={`w-full rounded px-2 py-0.5 text-left text-xs capitalize transition ${
                              isSubActive
                                ? "font-semibold text-[var(--primary)]"
                                : "text-[var(--muted)] hover:text-[var(--foreground)]"
                            }`}
                          >
                            {sub}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Brands */}
      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Brands
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {brands.map((brand) => {
            const isSelected = activeBrand.toLowerCase() === brand.toLowerCase();
            return (
              <button
                key={brand}
                type="button"
                onClick={() => updateFilters({ brand: isSelected ? null : brand })}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  isSelected
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)] hover:border-[var(--border-strong)]"
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
          Price Range (₹)
        </h3>
        <form onSubmit={applyPriceFilter} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="min-price" className="sr-only">
                Min Price
              </label>
              <input
                id="min-price"
                type="number"
                min={0}
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="max-price" className="sr-only">
                Max Price
              </label>
              <input
                id="max-price"
                type="number"
                min={0}
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </div>
          <Button type="submit" variant="outline" size="sm" className="w-full">
            Apply Price
          </Button>
        </form>
      </div>
      </div>
    </aside>
  );
}
