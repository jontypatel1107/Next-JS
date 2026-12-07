import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#141413] text-[#FAF8F5]">
      <Container className="pb-10 pt-16">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/images/logo.svg"
                alt="Thread & Form"
                width={34}
                height={34}
              />
              <div>
                <span className="block font-editorial text-xl font-bold tracking-tight text-white">
                  Thread &amp; Form
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D4944E]">
                  Studio Apparel
                </span>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-[#a5a29c]">
              Modern Indian menswear, womenswear, and structured daily essentials—cut
              from breathable cottons, crisp linen, and heavyweight knits.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-[#d6d2ca]">
              <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
              Cash on Delivery &middot; Free Shipping Over ₹999
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4944E]">
              Collections
            </h3>

            <ul className="space-y-2.5 text-sm text-[#c7c3ba]">
              <li>
                <Link href="/products" className="transition-colors hover:text-white">
                  Full Catalog
                </Link>
              </li>
              <li>
                <Link href="/inspect" className="transition-colors hover:text-white">
                  Studio Loupe
                </Link>
              </li>
              <li>
                <Link href="/categories/shirting" className="transition-colors hover:text-white">
                  Shirting
                </Link>
              </li>
              <li>
                <Link href="/categories/womenswear" className="transition-colors hover:text-white">
                  Womenswear
                </Link>
              </li>
              <li>
                <Link href="/categories/outerwear" className="transition-colors hover:text-white">
                  Outerwear
                </Link>
              </li>
              <li>
                <Link href="/categories/tailoring" className="transition-colors hover:text-white">
                  Tailoring
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Service */}
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4944E]">
              Client Care
            </h3>

            <ul className="space-y-2.5 text-sm text-[#c7c3ba]">
              <li>
                <Link href="/orders" className="transition-colors hover:text-white">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="transition-colors hover:text-white">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  Studio Story
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-white">
                  Terms &amp; Returns
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4944E]">
                Studio Concierge
              </h3>

              <ul className="mt-3 space-y-2 text-sm text-[#d6d2ca]">
                <li className="font-medium text-white">concierge@threadandform.store</li>
                <li className="text-xs text-[#a5a29c]">Mon – Sat, 9:00 AM – 6:00 PM IST</li>
              </ul>

              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
              >
                Contact Desk &rarr;
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-center text-xs text-[#8f8c85] sm:flex-row sm:text-left">
          <p>&copy; {new Date().getFullYear()} Thread &amp; Form Studio. All rights reserved.</p>
          <p>Cash on Delivery &middot; 7-Day Returns &middot; India</p>
        </div>
      </Container>
    </footer>
  );
}
