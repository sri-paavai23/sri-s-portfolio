import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageSlotPlaceholderProps {
  label: string;
  hint?: string;
  className?: string;
}

export function ImageSlotPlaceholder({
  label,
  hint = "Upload in /admin",
  className,
}: ImageSlotPlaceholderProps) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[linear-gradient(135deg,rgba(24,24,27,0.95),rgba(17,17,20,0.95))] p-5 text-center",
        className
      )}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-dashed border-[var(--color-accent)]/35 bg-[var(--color-accent)]/5 text-[var(--color-accent)]">
        <ImageIcon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-medium text-[var(--color-foreground)]/90">
          {label}
        </p>
        <p className="font-mono text-[11px] text-[var(--color-muted)]">{hint}</p>
      </div>
    </div>
  );
}
