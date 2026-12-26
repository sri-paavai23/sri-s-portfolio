"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Award, ExternalLink, X } from "lucide-react";
import { ImageSlotPlaceholder } from "@/components/ui/ImageSlotPlaceholder";
import type { PublicImage } from "./ProjectCard";

interface CourseCardProps {
  name: string;
  provider: string;
  certificateUrl: string | null;
  image: PublicImage | null;
}

export function CourseCard({
  name,
  provider,
  certificateUrl,
  image,
}: CourseCardProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen]);

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-300 hover:border-[var(--color-accent)]/50 hover:shadow-[0_0_24px_-6px_rgba(52,211,153,0.28)]">
        {/* 16:9 certificate image or placeholder */}
        {image ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Preview certificate for ${name}`}
            className="relative aspect-video w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-muted-surface)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            <Image
              src={image.url}
              alt={image.alt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 370px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ) : (
          <div className="aspect-video w-full border-b border-dashed border-[var(--color-border)]">
            <ImageSlotPlaceholder
              label="Certificate image"
              hint="Upload in /admin"
            />
          </div>
        )}

        <div className="flex flex-1 flex-col p-6">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-muted-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-accent)]">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{provider}</span>
          </div>

          <h3 className="mt-3 text-base font-semibold leading-snug tracking-tight text-[var(--color-foreground)]">
            {name}
          </h3>

          <div className="mt-auto pt-5">
            {certificateUrl ? (
              <a
                href={certificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-xs font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              >
                <span>View certificate</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : image ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-xs font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              >
                <span>View certificate</span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]/60 px-4 py-2 text-xs font-medium text-[var(--color-muted)] opacity-60"
              >
                <span>View certificate</span>
              </button>
            )}
          </div>
        </div>
      </article>

      {lightboxOpen && image && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={image.alt}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close certificate preview"
              className="absolute top-5 right-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/90 text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[var(--color-background)]">
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-contain"
              />
            </div>
            <p className="mt-3 px-1 text-sm text-[var(--color-muted)]">
              {name} — {provider}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
