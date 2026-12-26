import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <Container className="py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/#hero"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--color-foreground)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--color-foreground)] font-mono text-[11px] font-bold text-[var(--color-background)]">
                {siteConfig.shortName}
              </span>
              <span>{siteConfig.name}</span>
            </Link>
            <p className="mt-2 text-xs text-[var(--color-muted)]">{siteConfig.role}</p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
            {siteConfig.navItems.map((item) => (
              <Link
                key={item.id}
                href={`/${item.href}`}
                className="text-xs font-medium text-[var(--color-muted)] transition-colors hover:text-[var(--color-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-muted)] sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {siteConfig.name}
          </p>
          <a
            href={siteConfig.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--color-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            github.com/sri-paavai23
          </a>
        </div>
      </Container>
    </footer>
  );
}
