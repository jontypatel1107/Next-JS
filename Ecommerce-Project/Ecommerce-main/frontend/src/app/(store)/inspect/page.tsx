import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import InspectGalleryClient from "@/components/store/InspectGalleryClient";
import { getProducts } from "@/backend/services/product.service";
import type { IProductDTO } from "@/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Inspect Available Garments",
  description:
    "Interactive garment inspection studio with zoom loupe, fabric notes, and live stock availability.",
};

function loadLocalFallback(): IProductDTO[] {
  try {
    const filePath = path.resolve(process.cwd(), "..", "backend", "data", "product.json");
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as Array<Record<string, unknown>>;
    return raw.map((item, idx) => ({
      _id: `local-${idx}`,
      name: String(item.name ?? ""),
      description: String(item.description ?? ""),
      price: Number(item.price ?? 0),
      stock: Number(item.stock ?? 0),
      category: String(item.category ?? ""),
      subCategory: String(item.subCategory ?? ""),
      brand: String(item.brand ?? ""),
      images: Array.isArray(item.images) ? item.images.map(String) : [],
      variants: Array.isArray(item.variants) ? item.variants.map(String) : ["Standard"],
      rating: Number(item.rating ?? 4.7),
      numReviews: Number(item.numReviews ?? 0),
      isActive: Boolean(item.isActive ?? true),
    }));
  } catch {
    return [];
  }
}

export default async function InspectPage() {
  let products: IProductDTO[] = [];
  let isFallback = false;

  try {
    const data = await getProducts({ limit: 250, sort: "newest" });
    products = data.products;
  } catch {
    products = loadLocalFallback();
    isFallback = true;
  }

  return (
    <div className="bg-[var(--background)] py-10 sm:py-12">
      <Container>
        <div className="mb-8 border-b border-[var(--border)] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
            Thread &amp; Form Studio Loupe
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Inspect Available Pieces
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            Select any available garment from the archive to magnify fabric texture,
            compare angles, check stock counts, and select your size.
          </p>
        </div>

        <InspectGalleryClient products={products} isFallback={isFallback} />
      </Container>
    </div>
  );
}
