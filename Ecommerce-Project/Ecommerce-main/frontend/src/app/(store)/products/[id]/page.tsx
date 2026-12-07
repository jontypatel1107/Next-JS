import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Ruler, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import Container from "@/components/ui/Container";
import BackButton from "@/components/store/BackButton";
import ProductImageGallery from "@/components/store/ProductImageGallery";
import ProductDetailClient from "@/components/store/ProductDetailClient";
import ProductReviewsSection from "@/components/store/ProductReviewsSection";
import RelatedProductsSection from "@/components/store/RelatedProductsSection";
import { Reveal } from "@/components/motion/LusionMotion";
import { getProductById, getProducts } from "@/backend/services/product.service";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await getProducts({ limit: 12, sort: "newest" });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id).catch(() => null);
  if (!product) {
    return { title: "Garment Not Found" };
  }
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id).catch(() => null);

  if (!product) {
    notFound();
  }

  const sizes = product.variants.length > 0 ? product.variants : ["Standard"];

  return (
    <div className="bg-[var(--background)] py-10 sm:py-12">
      <Container>
        {/* Top Breadcrumb & Back */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]">
            <Link href="/" className="hover:text-[var(--primary)]">
              Home
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-[var(--primary)]">
              Catalog
            </Link>
            <span>/</span>
            <Link
              href={`/categories/${product.category}`}
              className="capitalize hover:text-[var(--primary)]"
            >
              {product.category}
            </Link>
            <span>/</span>
            <span className="line-clamp-1 font-medium text-[var(--foreground)]">
              {product.name}
            </span>
          </nav>
          <BackButton />
        </div>

        {/* Main Product Inspection Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <ProductImageGallery
              images={product.images}
              name={product.name}
              stock={product.stock}
            />
          </Reveal>

          <Reveal delay={90} className="lg:col-span-6">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
                  {product.brand} &middot; {product.category} / {product.subCategory}
                </p>

                <h1 className="mt-2 font-editorial text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  {product.name}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <span className="tabular-nums text-2xl font-bold text-[var(--foreground)]">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>

                  <div className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs">
                    <Star
                      size={13}
                      className="fill-[#D4944E] text-[#D4944E]"
                    />
                    <span className="tabular-nums font-semibold">
                      {product.rating.toFixed(1)}
                    </span>
                    <span className="text-[var(--muted)]">
                      ({product.numReviews}{" "}
                      {product.numReviews === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm leading-7 text-[var(--muted)]">
                {product.description}
              </p>

              <ProductDetailClient product={product} />

              {/* Available Sizes & Fit Reference */}
              <div className="rounded-xl border border-[var(--border)] bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground)]">
                  <Ruler size={15} className="text-[var(--primary)]" />
                  <span>Available Sizes &amp; Garment Fit</span>
                </div>
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Offered variants for this piece:{" "}
                  <span className="font-semibold text-[var(--foreground)]">
                    {sizes.join(" · ")}
                  </span>
                  . Standard Indian sizing — choose your usual size for a clean
                  tailored drape, or size up for a relaxed layer.
                </p>
              </div>

              {/* Service Guarantees */}
              <div className="grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
                <div className="flex items-start gap-2.5 text-xs">
                  <Truck size={16} className="mt-0.5 shrink-0 text-[var(--primary)]" />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">
                      Free Courier
                    </p>
                    <p className="text-[var(--muted)]">Orders above ₹999</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs">
                  <ShieldCheck
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--primary)]"
                  />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">
                      Cash on Delivery
                    </p>
                    <p className="text-[var(--muted)]">Doorstep payment</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 text-xs">
                  <RotateCcw
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--primary)]"
                  />
                  <div>
                    <p className="font-semibold text-[var(--foreground)]">
                      7-Day Returns
                    </p>
                    <p className="text-[var(--muted)]">Easy exchange &amp; return</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Reviews & Related Garments wrapped in Suspense boundaries */}
        <Suspense
          fallback={
            <div className="mt-14 border-t border-[var(--border)] pt-10">
              <div className="h-48 animate-pulse rounded-xl bg-white" />
            </div>
          }
        >
          <ProductReviewsSection
            productId={product._id}
            rating={product.rating}
            numReviews={product.numReviews}
          />
        </Suspense>

        <Suspense
          fallback={
            <div className="mt-14 border-t border-[var(--border)] pt-10">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-72 animate-pulse rounded-xl bg-white" />
                ))}
              </div>
            </div>
          }
        >
          <RelatedProductsSection
            productId={product._id}
            category={product.category}
          />
        </Suspense>
      </Container>
    </div>
  );
}
