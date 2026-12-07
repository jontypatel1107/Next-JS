import type { Metadata } from "next";
import Container from "@/components/ui/Container";
import { Reveal } from "@/components/motion/LusionMotion";

export const metadata: Metadata = {
  title: "Contact Studio",
};

export default function ContactPage() {
  return (
    <Container className="py-14">
      <div className="mx-auto max-w-2xl space-y-6">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
            Client Concierge
          </p>
          <h1 className="mt-2 font-editorial text-3xl font-bold tracking-tight sm:text-4xl">
            Contact Thread &amp; Form
          </h1>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            Have a question about garment sizing, delivery, or returns? Reach out to
            our client concierge desk using the details below.
          </p>
        </Reveal>

        <Reveal delay={80}>
          <div className="space-y-4 rounded-xl border border-[var(--border)] bg-white p-6 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                Concierge Email
              </p>
              <p className="mt-0.5 font-medium text-[var(--foreground)]">
                concierge@threadandform.store
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                Studio Hours
              </p>
              <p className="mt-0.5 font-medium text-[var(--foreground)]">
                Monday – Saturday, 9:00 AM – 6:00 PM IST
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Container>
  );
}
