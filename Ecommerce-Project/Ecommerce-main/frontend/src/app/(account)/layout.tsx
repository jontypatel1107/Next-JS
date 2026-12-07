import { requireUser } from "@/backend/lib/auth-helpers";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Container from "@/components/ui/Container";
import AccountSidebarNav from "@/components/account/AccountSidebarNav";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/orders");

  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <main className="min-h-screen bg-[var(--background)] py-10">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
            <aside className="h-fit rounded-2xl border border-[var(--border)] bg-white p-5">
              <div className="border-b border-[var(--border)] pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
                  Client Account
                </p>
                <p className="mt-1 truncate font-editorial text-lg font-semibold">
                  {user.name}
                </p>
                <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
              </div>

              <AccountSidebarNav />
            </aside>

            <div className="min-w-0">{children}</div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
