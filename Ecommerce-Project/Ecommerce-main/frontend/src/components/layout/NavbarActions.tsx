"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Search,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  Heart,
  Package,
  ShieldCheck,
  LogOut,
  ChevronDown,
} from "lucide-react";
import NavbarNavLinks from "./NavbarNavLinks";
import { useCartStore } from "@/stores/cart.store";
import { useWishlistStore } from "@/stores/wishlist.store";

export default function NavbarActions() {
  const router = useRouter();
  const { data: session } = useSession();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const cartItems = useCartStore((s) => s.items);
  const cartHydrated = useCartStore((s) => s.hasHydrated);
  const clearCart = useCartStore((s) => s.clearCart);
  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const wishlistIds = useWishlistStore((s) => s.productIds);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);

  const user = session?.user;

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSearchOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
          aria-label="Search products"
        >
          <Search size={16} strokeWidth={1.75} />
        </button>

        <Link
          href="/wishlist"
          aria-label="Wishlist"
          className="relative hidden h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] sm:flex"
        >
          <Heart size={16} strokeWidth={1.75} />
          {wishlistHydrated && wishlistIds.length > 0 && (
            <span className="tabular-nums absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-md bg-[var(--foreground)] px-1 text-[10px] font-semibold text-white">
              {wishlistIds.length}
            </span>
          )}
        </Link>

        {user ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className="flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-white px-3 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)]"
              aria-label="Account menu"
            >
              <UserRound size={15} strokeWidth={1.75} />
              <span className="hidden max-w-[96px] truncate sm:inline">
                {user.name || "Account"}
              </span>
              <ChevronDown size={13} strokeWidth={1.75} className="text-[var(--muted)]" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-[var(--border)] bg-white py-2 shadow-lg">
                <div className="border-b border-[var(--border)] px-4 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold">{user.name}</p>
                    <span className="rounded bg-[var(--secondary)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--primary)]">
                      {user.role}
                    </span>
                  </div>
                  <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
                </div>

                <Link
                  href="/account"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm transition-colors hover:bg-[var(--secondary)]"
                >
                  <UserRound size={15} strokeWidth={1.75} /> My Profile
                </Link>

                <Link
                  href="/orders"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm transition-colors hover:bg-[var(--secondary)]"
                >
                  <Package size={15} strokeWidth={1.75} /> My Orders
                </Link>

                <Link
                  href="/wishlist"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm transition-colors hover:bg-[var(--secondary)]"
                >
                  <Heart size={15} strokeWidth={1.75} /> Wishlist
                </Link>

                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--secondary)]"
                  >
                    <ShieldCheck size={15} strokeWidth={1.75} /> Admin Console
                  </Link>
                )}

                <div className="my-1 border-t border-[var(--border)]" />

                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    clearCart();
                    signOut({ callbackUrl: "/" });
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-red-700 transition-colors hover:bg-red-50"
                >
                  <LogOut size={15} strokeWidth={1.75} /> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href="/login"
              className="flex h-9 items-center rounded-xl border border-[var(--border)] bg-white px-4 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)]"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="flex h-9 items-center rounded-xl bg-[var(--primary)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
            >
              Register
            </Link>
          </div>
        )}

        <Link
          href="/cart"
          aria-label="Shopping cart"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-white text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
        >
          <ShoppingBag size={16} strokeWidth={1.75} />
          {cartHydrated && totalCartCount > 0 && (
            <span className="tabular-nums absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-md bg-[var(--primary)] px-1 text-[10px] font-semibold text-white">
              {totalCartCount}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-white lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={17} strokeWidth={1.75} /> : <Menu size={17} strokeWidth={1.75} />}
        </button>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="absolute left-0 right-0 top-16 z-50 border-b border-[var(--border)] bg-[var(--background)] px-4 py-3 shadow-md">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-2xl items-center gap-2"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Thread & Form by silhouette, fabric, or label..."
              className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-xl bg-[var(--primary)] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="absolute left-0 right-0 top-16 z-50 border-b border-[var(--border)] bg-[var(--background)] px-4 py-5 shadow-md lg:hidden">
          <NavbarNavLinks mobile onNavigate={() => setMenuOpen(false)} />
          {!user && (
            <div className="mt-4 flex gap-3 border-t border-[var(--border)] pt-4">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full border border-[var(--border)] bg-white py-2 text-center text-sm font-medium"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-full bg-[var(--primary)] py-2 text-center text-sm font-medium text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}
