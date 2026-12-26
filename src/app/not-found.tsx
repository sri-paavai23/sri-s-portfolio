import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <section className="py-24 sm:py-32">
      <Container className="text-center">
        <p className="font-mono text-sm font-medium text-[var(--color-muted)]">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--color-foreground)] sm:text-4xl">
          Page not found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--color-muted)]">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg bg-[var(--color-foreground)] px-5 py-2.5 text-sm font-medium text-[var(--color-background)] transition-opacity hover:opacity-85"
          >
            Back to home
          </Link>
        </div>
      </Container>
    </section>
  );
}
