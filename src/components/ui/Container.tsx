import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

/**
 * Single shared layout container (max-width: 1200px) used by the navbar,
 * every section, and the footer so all left and right edges align.
 */
export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1200px] px-5 sm:px-6 lg:px-8",
        className
      )}
    >
      {children}
    </div>
  );
}
