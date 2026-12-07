import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/backend/lib/auth-helpers";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect("/");
  }

  return (
    <div className="grid min-h-screen bg-[var(--background)] lg:grid-cols-12">
      {/* Left Brand Showcase (Desktop) */}
      <div className="hidden flex-col justify-between border-r border-white/10 bg-[#141413] p-12 text-[#FAF8F5] lg:col-span-5 lg:flex">
        <Link href="/" className="inline-flex items-center gap-3">
          <Image src="/images/logo.svg" alt="Thread & Form" width={36} height={36} priority />
          <div>
            <span className="block font-editorial text-2xl font-bold tracking-tight text-white">
              Thread &amp; Form
            </span>
            <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D4944E]">
              Studio Apparel
            </span>
          </div>
        </Link>

        <div className="max-w-md space-y-5">
          <span className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D4944E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
            Contemporary Indian Apparel
          </span>
          <h2 className="font-editorial text-4xl font-bold leading-tight text-white">
            Precision cuts &amp; tactile fabrics with transparent doorstep delivery.
          </h2>
          <p className="text-sm leading-6 text-[#b8b4ac]">
            Sign in to sync your garment bag across devices, check out with Cash on
            Delivery, track live order milestones, and share verified buyer reviews.
          </p>
        </div>

        <p className="text-xs text-[#8f8c85]">
          &copy; {new Date().getFullYear()} Thread &amp; Form &middot; Free delivery above ₹999
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-col items-center justify-center px-4 py-12 lg:col-span-7">
        <Link href="/" className="mb-8 inline-flex items-center gap-2.5 lg:hidden">
          <Image src="/images/logo.svg" alt="Thread & Form" width={32} height={32} priority />
          <span className="font-editorial text-2xl font-bold tracking-tight text-[var(--foreground)]">
            Thread &amp; Form
          </span>
        </Link>

        <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-8 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
}
