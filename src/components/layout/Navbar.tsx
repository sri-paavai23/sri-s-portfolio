"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");

  const resolveHref = (hash: string) => (isHome ? hash : `/${hash}`);

  // Track active section while scrolling on the home page
  useEffect(() => {
    if (!isHome) return;
    const sectionIds = siteConfig.navItems.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <a
            href={resolveHref("#hero")}
            className="group flex shrink-0 items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--color-foreground)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-foreground)] font-mono text-xs font-bold text-[var(--color-background)] transition-transform duration-200 group-hover:scale-105">
              {siteConfig.shortName}
            </span>
            <span>{siteConfig.name}</span>
          </a>

          {/* Desktop navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex lg:items-center lg:gap-0.5 xl:gap-1">
            {siteConfig.navItems.map((item) => {
              const active = isHome && activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={resolveHref(item.href)}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-md px-2.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] xl:px-3 xl:text-sm",
                    active
                      ? "bg-[var(--color-muted-surface)] text-[var(--color-foreground)]"
                      : "text-[var(--color-muted)] hover:bg-[var(--color-muted-surface)]/70 hover:text-[var(--color-foreground)]"
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-muted-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] lg:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {/* Mobile navigation drawer */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[var(--color-border)] bg-[var(--color-surface)] lg:hidden"
        >
          <Container className="py-4">
            <ul className="flex flex-col gap-1">
              {siteConfig.navItems.map((item) => {
                const active = isHome && activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={resolveHref(item.href)}
                      aria-current={active ? "location" : undefined}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        "block rounded-lg px-3.5 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]",
                        active
                          ? "bg-[var(--color-muted-surface)] text-[var(--color-foreground)]"
                          : "text-[var(--color-muted)] hover:bg-[var(--color-muted-surface)]/70 hover:text-[var(--color-foreground)]"
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </Container>
        </nav>
      )}
    </header>
  );
}
