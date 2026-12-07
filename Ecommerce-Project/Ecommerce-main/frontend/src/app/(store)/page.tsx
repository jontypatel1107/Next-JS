import Link from "next/link";
import {
  Shirt,
  Layers,
  Feather,
  Scissors,
  Sparkles,
  Watch,
  Truck,
  ShieldCheck,
  RotateCcw,
  ArrowUpRight,
} from "lucide-react";
import Container from "@/components/ui/Container";
import ProductCard from "@/components/store/ProductCard";
import { Magnetic, ParallaxFrame, Reveal } from "@/components/motion/LusionMotion";
import { getFeaturedProducts, getNewArrivals } from "@/backend/services/product.service";

export const revalidate = 60;

const departments = [
  {
    code: "01",
    name: "Shirting",
    slug: "shirting",
    description: "Raw linen, Oxford weaves & printed camp collars",
    Icon: Shirt,
    featured: true,
  },
  {
    code: "02",
    name: "Womenswear",
    slug: "womenswear",
    description: "Evening velvet, co-ord sets & breathable kurtas",
    Icon: Feather,
    featured: true,
  },
  {
    code: "03",
    name: "Outerwear",
    slug: "outerwear",
    description: "Harrington jackets, overshirts & varsity silhouettes",
    Icon: Layers,
    featured: false,
  },
  {
    code: "04",
    name: "Tailoring",
    slug: "tailoring",
    description: "Pleated corduroy trousers, chinos & relaxed denim",
    Icon: Scissors,
    featured: false,
  },
  {
    code: "05",
    name: "Knitwear",
    slug: "knitwear",
    description: "Textured polos, sweaters & mid-layer knits",
    Icon: Sparkles,
    featured: false,
  },
  {
    code: "06",
    name: "Accessories",
    slug: "accessories",
    description: "220 GSM cotton caps, chains & finishing accents",
    Icon: Watch,
    featured: false,
  },
];

const studioPillars = [
  {
    index: "01",
    title: "Material Density",
    body: "220 GSM combed cottons, breathable linen weaves, and textured corduroy selected for year-round Indian climates.",
  },
  {
    index: "02",
    title: "Structured Proportions",
    body: "Relaxed camp collars, clean shoulder lines, and versatile silhouettes built to transition from studio to evening.",
  },
  {
    index: "03",
    title: "Doorstep Confidence",
    body: "Pay at your doorstep with Cash on Delivery, track every milestone live, or initiate returns within 7 days.",
  },
];

export default async function HomePage() {
  const [featured, newArrivals] = await Promise.all([
    getFeaturedProducts(4).catch(() => []),
    getNewArrivals(4).catch(() => []),
  ]);

  const primaryDepts = departments.filter((d) => d.featured);
  const secondaryDepts = departments.filter((d) => !d.featured);

  return (
    <div className="overflow-x-clip">
      {/* Editorial Split Hero */}
      <section className="relative border-b border-[var(--border)] bg-[var(--background)]">
        <Container className="py-10 sm:py-14 lg:py-18">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="lusion-hero-mask">
                <span
                  className="inline-flex items-center gap-2.5 rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--foreground)]"
                  style={{ animationDelay: "40ms" }}
                >
                  <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
                  Thread &amp; Form &middot; Archive 04
                </span>
              </div>

              <div className="lusion-hero-mask mt-5">
                <h1
                  className="text-4xl font-bold leading-[1.04] tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-[60px]"
                  style={{ animationDelay: "120ms" }}
                >
                  Precision cuts &amp; tactile fabrics for everyday dressing.
                </h1>
              </div>

              <p
                className="lusion-hero-fade mt-5 max-w-xl text-base leading-7 text-[var(--muted)]"
                style={{ animationDelay: "240ms" }}
              >
                Explore 130+ curated pieces across seven contemporary Indian labels—from
                relaxed linen shirting and structured overshirts to evening tailoring.
              </p>

              <div
                className="lusion-hero-fade mt-8 flex flex-wrap items-center gap-3"
                style={{ animationDelay: "340ms" }}
              >
                <Magnetic>
                  <Link
                    href="/products"
                    data-cursor="explore"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
                  >
                    Browse Catalog <ArrowUpRight size={16} />
                  </Link>
                </Magnetic>

                <Magnetic strength={0.15}>
                  <Link
                    href="/inspect"
                    className="inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-white px-7 py-3.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--secondary)]"
                  >
                    Open Studio Loupe
                  </Link>
                </Magnetic>
              </div>

              <div
                className="lusion-hero-fade mt-10 grid max-w-lg grid-cols-3 divide-x divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-white p-4"
                style={{ animationDelay: "440ms" }}
              >
                <div className="pr-3">
                  <p className="font-editorial text-xl font-bold text-[var(--foreground)] sm:text-2xl">
                    7 Houses
                  </p>
                  <p className="text-xs text-[var(--muted)]">Curated Indian labels</p>
                </div>
                <div className="px-4">
                  <p className="font-editorial text-xl font-bold text-[var(--foreground)] sm:text-2xl">
                    100% COD
                  </p>
                  <p className="text-xs text-[var(--muted)]">Pay at doorstep</p>
                </div>
                <div className="pl-4">
                  <p className="font-editorial text-xl font-bold text-[var(--foreground)] sm:text-2xl">
                    7-Day
                  </p>
                  <p className="text-xs text-[var(--muted)]">Easy return window</p>
                </div>
              </div>
            </div>

            {/* Lookbook Feature Frame */}
            <ParallaxFrame className="relative lg:col-span-5" speed={0.05}>
              <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[#141413] p-3 shadow-lg">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#242321]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=80"
                    alt="Curated contemporary apparel on display"
                    className="lusion-hero-image h-full w-full object-cover"
                  />
                  <span className="absolute right-3 top-3 rounded-lg bg-[#141413]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4944E] backdrop-blur-sm">
                    Season 04
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 px-2 pb-1 pt-4 text-[#FAF8F5]">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D4944E]">
                      Studio Edit &middot; Lookbook
                    </p>
                    <p className="mt-1 font-editorial text-base font-bold leading-snug sm:text-lg">
                      Linen, Corduroy &amp; Evening Velvet
                    </p>
                  </div>
                  <p className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 tabular-nums text-xs font-semibold text-white">
                    From ₹1,449
                  </p>
                </div>
              </div>
            </ParallaxFrame>
          </div>
        </Container>
      </section>

      {/* Label Marquee Ribbon */}
      <div className="overflow-hidden border-b border-white/10 bg-[#141413] py-3.5 text-[#FAF8F5]">
        <div className="lusion-marquee-track text-[11px] font-semibold uppercase tracking-[0.22em]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              <span>Thread &amp; Form</span>
              <span className="text-[var(--primary)]">&diams;</span>
              <span>Powerlook</span>
              <span className="text-[#D4944E]">&diams;</span>
              <span>The Bear House</span>
              <span className="text-[var(--primary)]">&diams;</span>
              <span>Snitch</span>
              <span className="text-[#D4944E]">&diams;</span>
              <span>Blue Island</span>
              <span className="text-[var(--primary)]">&diams;</span>
              <span>Bonkers Corner</span>
              <span className="text-[#D4944E]">&diams;</span>
              <span>SASSAFRAS</span>
              <span className="text-[var(--primary)]">&diams;</span>
              <span>Veirdo</span>
              <span className="text-[#D4944E]">&diams;</span>
            </div>
          ))}
        </div>
      </div>

      {/* Browse by Department Asymmetric Bento */}
      <section className="border-b border-[var(--border)] bg-[var(--secondary)] py-14 lg:py-18">
        <Container>
          <Reveal>
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary)]">
                  Department Index
                </p>
                <h2 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                  Shop by Department
                </h2>
              </div>

              <Link
                href="/categories"
                className="hidden items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] sm:inline-flex"
              >
                All departments <ArrowUpRight size={14} />
              </Link>
            </div>
          </Reveal>

          {/* Top 2 Feature Departments */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {primaryDepts.map(({ code, name, slug, description, Icon }, idx) => (
              <Reveal key={slug} delay={idx * 70}>
                <Link
                  href={`/categories/${slug}`}
                  data-cursor="explore"
                  className="group flex h-full items-center justify-between gap-5 rounded-2xl border border-[var(--border)] bg-white p-6 transition-[border-color,transform,box-shadow] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-1 hover:border-[var(--primary)] hover:shadow-[0_16px_32px_-18px_rgba(184,68,38,0.28)]"
                >
                  <div className="flex items-center gap-5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#141413] text-white transition-colors duration-300 group-hover:bg-[var(--primary)]">
                      <Icon size={22} strokeWidth={1.6} />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-[var(--primary)]">
                        {code} / FEATURED
                      </span>
                      <h3 className="mt-0.5 font-editorial text-2xl font-bold text-[var(--foreground)]">
                        {name}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--muted)]">{description}</p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={19}
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--primary)]"
                  />
                </Link>
              </Reveal>
            ))}
          </div>

          {/* Remaining 4 Compact Department Cards */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {secondaryDepts.map(({ code, name, slug, description, Icon }, idx) => (
              <Reveal key={slug} delay={idx * 60}>
                <Link
                  href={`/categories/${slug}`}
                  data-cursor="explore"
                  className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white p-5 transition-[border-color,transform,box-shadow] duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] hover:-translate-y-1 hover:border-[var(--primary)] hover:shadow-[0_14px_28px_-16px_rgba(184,68,38,0.24)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--primary)] transition-colors duration-300 group-hover:bg-[var(--primary)] group-hover:text-white">
                      <Icon size={19} strokeWidth={1.6} />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[var(--muted)]">
                      {code}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-editorial text-lg font-bold text-[var(--foreground)]">
                        {name}
                      </h3>
                      <ArrowUpRight
                        size={16}
                        className="text-[var(--muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--primary)]"
                      />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                      {description}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured Garments */}
      {featured.length > 0 && (
        <section className="border-b border-[var(--border)] bg-[var(--background)] py-14 lg:py-18">
          <Container>
            <Reveal>
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                    01 / Highest Rated
                  </p>
                  <h2 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                    Featured Pieces
                  </h2>
                </div>
                <Link
                  href="/products?sort=rating"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)] hover:underline"
                >
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product, idx) => (
                <Reveal key={product._id} delay={idx * 75} scale>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="border-b border-[var(--border)] bg-white py-14 lg:py-18">
          <Container>
            <Reveal>
              <div className="mb-8 flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                    02 / Fresh Drops
                  </p>
                  <h2 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                    New Arrivals
                  </h2>
                </div>
                <Link
                  href="/products?sort=newest"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--primary)] hover:underline"
                >
                  Shop newest <ArrowUpRight size={15} />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product, idx) => (
                <Reveal key={product._id} delay={idx * 75} scale>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Studio Manifesto Two-Column Showcase */}
      <section className="bg-[#141413] py-16 text-[#FAF8F5] lg:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4944E]">
                The Thread &amp; Form Standard
              </p>

              <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-[42px]">
                Breathable cottons, crisp linen weaves, and structured fits built for daily wear.
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-[#b8b4ac]">
                Every garment in our catalog is vetted for fabric weight, clean drape, and
                lasting versatility across workdays, travel, and evenings.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Magnetic>
                  <Link
                    href="/about"
                    data-cursor="explore"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
                  >
                    Read Studio Story <ArrowUpRight size={15} />
                  </Link>
                </Magnetic>
              </div>
            </Reveal>

            <div className="space-y-3 lg:col-span-6">
              {studioPillars.map((pillar, idx) => (
                <Reveal key={pillar.index} delay={idx * 80}>
                  <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                    <span className="font-mono text-sm font-bold text-[#D4944E]">
                      {pillar.index}
                    </span>
                    <div>
                      <h3 className="font-editorial text-base font-bold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-xs leading-6 text-[#b8b4ac]">
                        {pillar.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Assurance Strip */}
      <section className="bg-[var(--background)] py-12">
        <Container>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <Reveal delay={0}>
              <div className="flex h-full items-start gap-4 rounded-2xl border border-[var(--border)] bg-white p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--secondary)] text-[var(--primary)]">
                  <Truck size={18} strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    Complimentary Delivery
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Free insured shipping on orders above ₹999 across India.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="flex h-full items-start gap-4 rounded-2xl border border-[var(--border)] bg-white p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--secondary)] text-[var(--primary)]">
                  <ShieldCheck size={18} strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    Cash on Delivery
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Simple doorstep COD settlement with live order status tracking.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={160}>
              <div className="flex h-full items-start gap-4 rounded-2xl border border-[var(--border)] bg-white p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--secondary)] text-[var(--primary)]">
                  <RotateCcw size={18} strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">
                    7-Day Hassle-Free Returns
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Request returns directly from your order details within 7 days.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </div>
  );
}
