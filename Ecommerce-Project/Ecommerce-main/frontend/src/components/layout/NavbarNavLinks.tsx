"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Catalog" },
  { href: "/categories", label: "Departments" },
  { href: "/inspect", label: "Studio Loupe" },
  { href: "/about", label: "Craft" },
  { href: "/contact", label: "Contact" },
];

export default function NavbarNavLinks({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className={cn(
        mobile ? "flex flex-col gap-1.5" : "hidden items-center gap-6 lg:flex"
      )}
    >
      {links.map((link) => {
        const isActive =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              mobile
                ? cn(
                    "rounded-xl px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
                    isActive
                      ? "bg-[var(--primary)] text-white"
                      : "text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--primary)]"
                  )
                : cn(
                    "relative py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
                    isActive
                      ? "text-[var(--primary)] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:rounded-full after:bg-[var(--primary)]"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  )
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
