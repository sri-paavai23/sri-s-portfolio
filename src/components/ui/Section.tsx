import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  index: string;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Section({ id, index, title, children, className }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-16 border-t border-[var(--color-border)] py-16 lg:py-20",
        className
      )}
    >
      <Container>
        <ScrollReveal>
          <div className="mb-8 flex items-baseline gap-3 lg:mb-10">
            <span className="font-mono text-xs font-medium tracking-wider text-[var(--color-accent)]">
              {index}
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-foreground)] sm:text-3xl">
              {title}
            </h2>
          </div>
          {children}
        </ScrollReveal>
      </Container>
    </section>
  );
}
