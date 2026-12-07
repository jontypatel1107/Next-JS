import Container from "@/components/ui/Container";

export default function ProductDetailLoading() {
  return (
    <Container className="py-12">
      <div className="mb-6 h-8 w-64 animate-pulse rounded-md bg-[var(--secondary)]" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="aspect-[3/4] animate-pulse rounded-xl bg-[var(--secondary)] lg:col-span-6" />
        <div className="space-y-5 lg:col-span-6">
          <div className="h-4 w-40 animate-pulse rounded bg-[var(--secondary)]" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-[var(--secondary)]" />
          <div className="h-8 w-32 animate-pulse rounded bg-[var(--secondary)]" />
          <div className="h-24 w-full animate-pulse rounded bg-[var(--secondary)]" />
          <div className="h-12 w-full animate-pulse rounded bg-[var(--secondary)]" />
        </div>
      </div>
    </Container>
  );
}
