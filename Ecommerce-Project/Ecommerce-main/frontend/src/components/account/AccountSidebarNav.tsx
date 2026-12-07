"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRound, Package, Heart, ShoppingBag, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/account", label: "Profile", Icon: UserRound, exact: true },
  { href: "/orders", label: "My Orders", Icon: Package, exact: false },
  { href: "/wishlist", label: "Wishlist", Icon: Heart, exact: true },
  { href: "/checkout", label: "Checkout", Icon: ShoppingBag, exact: true },
];

export default function AccountSidebarNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account navigation" className="mt-4 flex flex-col gap-1 text-sm">
      {navItems.map(({ href, label, Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium transition-colors",
              active
                ? "bg-[var(--primary)] text-white"
                : "text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--primary)]"
            )}
          >
            <Icon size={16} strokeWidth={1.75} />
            {label}
          </Link>
        );
      })}

      <Link
        href="/products"
        className="mt-3 inline-flex items-center gap-2 border-t border-[var(--border)] px-3 pt-3 text-xs font-semibold text-[var(--muted)] transition-colors hover:text-[var(--primary)]"
      >
        <ArrowLeft size={14} /> Continue Shopping
      </Link>
    </nav>
  );
}
