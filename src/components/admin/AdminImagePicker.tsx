"use client";

import { useEffect, useId, useRef, useState, type DragEvent } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { validatePortfolioImageFile } from "@/lib/supabase/storage";

interface AdminImagePickerProps {
  label: string;
  currentUrl: string | null;
  currentAlt: string;
  onFileSelected: (file: File | null) => void;
  onAltChange: (alt: string) => void;
  onClearExisting?: () => void;
  selectedFile: File | null;
  hint?: string;
}

export function AdminImagePicker({
  label,
  currentUrl,
  currentAlt,
  onFileSelected,
  onAltChange,
  onClearExisting,
  selectedFile,
  hint = "JPG, PNG, or WebP · Max 2 MB",
}: AdminImagePickerProps) {
  const inputId = useId();
  const altId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) {
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    const frame = window.requestAnimationFrame(() => setPreviewUrl(url));
    return () => {
      window.cancelAnimationFrame(frame);
      URL.revokeObjectURL(url);
      setPreviewUrl(null);
    };
  }, [selectedFile]);

  function handleFile(file: File | null) {
    setLocalError("");
    if (!file) {
      onFileSelected(null);
      return;
    }
    const err = validatePortfolioImageFile(file);
    if (err) {
      setLocalError(err);
      onFileSelected(null);
      return;
    }
    onFileSelected(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0] ?? null);
  }

  const displayUrl = previewUrl ?? currentUrl;

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium text-[var(--color-muted)]">{label}</p>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col gap-3 rounded-xl border border-dashed p-3.5 transition-colors sm:flex-row sm:items-center ${
          dragging
            ? "border-[var(--color-accent)] bg-[var(--color-accent)]/5"
            : "border-[var(--color-border)] bg-[var(--color-background)]"
        }`}
      >
        {displayUrl ? (
          <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayUrl}
              alt={currentAlt || label}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)]">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex cursor-pointer items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)]"
            >
              {displayUrl ? "Replace image" : "Choose image"}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              className="sr-only"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />

            {selectedFile && (
              <button
                type="button"
                onClick={() => {
                  handleFile(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel new file
              </button>
            )}

            {!selectedFile && currentUrl && onClearExisting && (
              <button
                type="button"
                onClick={onClearExisting}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-400 hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove image
              </button>
            )}
          </div>
          <p className="text-[11px] text-[var(--color-muted)]">
            {selectedFile ? `Selected: ${selectedFile.name}` : `Drag & drop or pick · ${hint}`}
          </p>
        </div>
      </div>

      {localError && (
        <p role="alert" className="text-xs font-medium text-red-400">
          {localError}
        </p>
      )}

      {(displayUrl || selectedFile) && (
        <div>
          <label
            htmlFor={altId}
            className="block text-xs font-medium text-[var(--color-muted)]"
          >
            Image alt text
          </label>
          <input
            id={altId}
            type="text"
            maxLength={200}
            value={currentAlt}
            onChange={(e) => onAltChange(e.target.value)}
            placeholder="Describe this image for accessibility"
            className="mt-1 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
