import type { SupabaseClient } from "@supabase/supabase-js";

export const PORTFOLIO_BUCKET = "portfolio";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export function validatePortfolioImageFile(file: File): string | null {
  if (file.size === 0) {
    return "The selected file is empty.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image must be 2 MB or smaller.";
  }

  const lower = file.name.toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lower.slice(dotIdx) : "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return "Only JPG, PNG, and WebP images are allowed.";
  }

  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    return "Only JPG, PNG, and WebP images are allowed.";
  }

  return null;
}

function buildStoragePath(folder: string, file: File): string {
  const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]+/g, "").replace(/^\/+|\/+$/g, "");
  const base = file.name.split(/[/\\]/).pop() || "image";
  const withoutExt = base.replace(/\.[^.]+$/, "");
  const safeName = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";

  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${safeFolder}/${safeName || "image"}-${unique}.${ext}`;
}

export async function uploadPortfolioImage(
  supabase: SupabaseClient,
  folder: string,
  file: File
): Promise<{ url: string; path: string }> {
  const validationError = validatePortfolioImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const path = buildStoragePath(folder, file);
  const { error: uploadError } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(path, file, {
      contentType: file.type || "image/jpeg",
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message || "Failed to upload image to Storage.");
  }

  const { data } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function removePortfolioImage(
  supabase: SupabaseClient,
  path: string | null | undefined
): Promise<void> {
  if (!path) return;
  await supabase.storage.from(PORTFOLIO_BUCKET).remove([path]);
}

export function slugifyText(value: string): string {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return slug || `item-${Date.now()}`;
}

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
