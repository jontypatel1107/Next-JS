import Link from "next/link";
import Image from "next/image";
import Container from "@/components/ui/Container";
import NavbarNavLinks from "./NavbarNavLinks";
import NavbarActions from "./NavbarActions";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/92 backdrop-blur-md">
      <Container>
        <div className="relative flex h-16 items-center justify-between gap-4">
          <Link href="/" className="inline-flex shrink-0 items-center gap-3">
            <Image
              src="/images/logo.svg"
              alt="Thread & Form"
              width={34}
              height={34}
              priority
            />
            <div className="flex flex-col leading-none">
              <span className="font-editorial text-lg font-bold tracking-tight text-[var(--foreground)]">
                Thread &amp; Form
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[var(--primary)]">
                Studio Apparel
              </span>
            </div>
          </Link>

          <NavbarNavLinks />

          <NavbarActions />
        </div>
      </Container>
    </header>
  );
}
