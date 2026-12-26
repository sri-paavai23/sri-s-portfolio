import { Container } from "@/components/ui/Container";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading portfolio"
      className="flex min-h-[calc(100svh-4rem)] items-center py-12"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
            <div className="h-12 w-3/4 animate-pulse rounded-xl bg-[var(--color-surface)]" />
            <div className="h-6 w-2/3 animate-pulse rounded-lg bg-[var(--color-surface)]" />
            <div className="flex gap-3 pt-4">
              <div className="h-10 w-28 animate-pulse rounded-lg bg-[var(--color-surface)]" />
              <div className="h-10 w-28 animate-pulse rounded-lg bg-[var(--color-surface)]" />
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-5 lg:justify-self-end">
            <div className="mx-auto aspect-[4/5] w-full max-w-[320px] animate-pulse rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] sm:max-w-[360px] lg:mx-0 lg:w-[380px]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
