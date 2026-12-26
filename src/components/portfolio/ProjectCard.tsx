"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { ImageSlotPlaceholder } from "@/components/ui/ImageSlotPlaceholder";

export interface PublicImage {
  id: string;
  url: string;
  alt: string;
}

interface ProjectCardProps {
  index: string;
  name: string;
  description: string;
  tags: string[];
  images: PublicImage[];
}

export function ProjectCard({
  index,
  name,
  description,
  tags,
  images,
}: ProjectCardProps) {
  const [lightboxImage, setLightboxImage] = useState<PublicImage | null>(null);
  const cover = images[0] ?? null;
  const gallery = images.slice(1);

  useEffect(() => {
    if (!lightboxImage) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxImage(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImage]);

  return (
    <>
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-300 hover:border-[var(--color-accent)]/50 hover:shadow-[0_0_24px_-6px_rgba(52,211,153,0.28)]">
        {/* Large 16:9 cover image or labelled placeholder */}
        {cover ? (
          <button
            type="button"
            onClick={() => setLightboxImage(cover)}
            aria-label={`Preview ${cover.alt}`}
            className="relative aspect-video w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-muted-surface)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            <Image
              src={cover.url}
              alt={cover.alt}
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ) : (
          <div className="aspect-video w-full border-b border-dashed border-[var(--color-border)]">
            <ImageSlotPlaceholder
              label={`${name} cover image`}
              hint="16:9 · Upload in /admin"
            />
          </div>
        )}

        <div className="flex flex-1 flex-col p-6">
          <span className="font-mono text-xs text-[var(--color-accent)]">
            {index}
          </span>
          <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">
            {name}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted)]">
            {description}
          </p>

          {tags.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-md border border-[var(--color-border)] bg-[var(--color-muted-surface)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--color-foreground)]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}

          {gallery.length > 0 && (
            <div className="mt-auto pt-5">
              <div className="flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-4">
                {gallery.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxImage(img)}
                    aria-label={`View gallery image: ${img.alt}`}
                    className="relative h-14 w-24 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-muted-surface)] transition-all hover:border-[var(--color-accent)]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-200 hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>

      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="absolute top-5 right-5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-background)]/90 text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[var(--color-background)]">
              <Image
                src={lightboxImage.url}
                alt={lightboxImage.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-contain"
              />
            </div>
            <p className="mt-3 px-1 text-sm text-[var(--color-muted)]">
              {lightboxImage.alt}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
