"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  isSafeHttpUrl,
  removePortfolioImage,
  slugifyText,
  uploadPortfolioImage,
} from "@/lib/supabase/storage";
import type { CourseRow } from "@/types/portfolio";
import { AdminImagePicker } from "./AdminImagePicker";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

interface CoursesManagerProps {
  courses: CourseRow[];
  onChange: (next: CourseRow[]) => void;
}

export function CoursesManager({ courses, onChange }: CoursesManagerProps) {
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("");
  const [certUrl, setCertUrl] = useState("");
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newAlt, setNewAlt] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editProvider, setEditProvider] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editAlt, setEditAlt] = useState("");
  const [clearEditImg, setClearEditImg] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!name.trim() || !provider.trim()) {
      setError("Course name and provider are required.");
      return;
    }
    if (certUrl.trim() && !isSafeHttpUrl(certUrl.trim())) {
      setError("Certificate URL must start with https:// or http://.");
      return;
    }

    setCreating(true);
    try {
      const supabase = createClient();
      const slug = `${slugifyText(name)}-${Date.now().toString(36).slice(-4)}`;
      const nextOrder =
        courses.length > 0
          ? Math.max(...courses.map((c) => c.display_order)) + 1
          : 0;

      let imageUrl: string | null = null;
      let imagePath: string | null = null;
      let imageAlt: string | null = null;

      if (newFile) {
        const uploaded = await uploadPortfolioImage(supabase, `courses/${slug}`, newFile);
        imageUrl = uploaded.url;
        imagePath = uploaded.path;
        imageAlt = newAlt.trim() || `${name.trim()} certificate`;
      }

      const { data, error: dbError } = await supabase
        .from("courses")
        .insert({
          slug,
          name: name.trim(),
          provider: provider.trim(),
          certificate_url: certUrl.trim() || null,
          image_url: imageUrl,
          image_path: imagePath,
          image_alt: imageAlt,
          display_order: nextOrder,
        })
        .select("*")
        .single();

      if (dbError || !data) {
        if (imagePath) await removePortfolioImage(supabase, imagePath);
        throw new Error(dbError?.message || "Failed to add course.");
      }

      onChange([...courses, data as CourseRow]);
      setName("");
      setProvider("");
      setCertUrl("");
      setNewFile(null);
      setNewAlt("");
      setSuccess("Course added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add course.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(course: CourseRow) {
    if (editUrl.trim() && !isSafeHttpUrl(editUrl.trim())) {
      setError("Certificate URL must start with https:// or http://.");
      return;
    }

    setBusyId(course.id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      let imageUrl = clearEditImg ? null : course.image_url;
      let imagePath = clearEditImg ? null : course.image_path;
      let imageAlt = clearEditImg ? null : editAlt.trim() || `${editName.trim()} certificate`;
      let oldPathToRemove: string | null =
        clearEditImg && course.image_path ? course.image_path : null;

      if (editFile) {
        const uploaded = await uploadPortfolioImage(
          supabase,
          `courses/${course.slug}`,
          editFile
        );
        oldPathToRemove = course.image_path;
        imageUrl = uploaded.url;
        imagePath = uploaded.path;
        imageAlt = editAlt.trim() || `${editName.trim()} certificate`;
      }

      const { data, error: dbError } = await supabase
        .from("courses")
        .update({
          name: editName.trim(),
          provider: editProvider.trim(),
          certificate_url: editUrl.trim() || null,
          image_url: imageUrl,
          image_path: imagePath,
          image_alt: imageUrl ? imageAlt : null,
        })
        .eq("id", course.id)
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to update course.");

      if (oldPathToRemove && oldPathToRemove !== imagePath) {
        await removePortfolioImage(supabase, oldPathToRemove);
      }

      onChange(courses.map((c) => (c.id === course.id ? (data as CourseRow) : c)));
      setEditingId(null);
      setEditFile(null);
      setClearEditImg(false);
      setSuccess("Course updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update course.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(course: CourseRow) {
    setBusyId(course.id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("courses")
        .delete()
        .eq("id", course.id);
      if (dbError) throw new Error(dbError.message);

      if (course.image_path) {
        await removePortfolioImage(supabase, course.image_path);
      }

      onChange(courses.filter((c) => c.id !== course.id));
      setSuccess("Course deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete course.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= courses.length) return;
    const reordered = [...courses];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      await Promise.all(
        reordered.map((item, idx) =>
          supabase.from("courses").update({ display_order: idx }).eq("id", item.id)
        )
      );
      onChange(reordered.map((item, idx) => ({ ...item, display_order: idx })));
      setSuccess("Course order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder courses.");
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <p role="alert" className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="rounded-lg border border-emerald-900/60 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
          {success}
        </p>
      )}

      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
      >
        <h2 className="text-base font-semibold text-[var(--color-foreground)]">Add course</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="course-name" className="block text-xs font-medium text-[var(--color-muted)]">
              Course name
            </label>
            <input
              id="course-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="course-provider" className="block text-xs font-medium text-[var(--color-muted)]">
              Provider
            </label>
            <input
              id="course-provider"
              type="text"
              required
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
        </div>
        <div>
          <label htmlFor="course-url" className="block text-xs font-medium text-[var(--color-muted)]">
            Certificate URL (optional)
          </label>
          <input
            id="course-url"
            type="url"
            value={certUrl}
            onChange={(e) => setCertUrl(e.target.value)}
            placeholder="https://..."
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
          />
        </div>
        <AdminImagePicker
          label="Certificate image (optional)"
          currentUrl={null}
          currentAlt={newAlt}
          selectedFile={newFile}
          onFileSelected={setNewFile}
          onAltChange={setNewAlt}
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 py-2 text-sm font-medium text-[var(--color-background)] hover:opacity-85 disabled:opacity-60"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>Add Course</span>
        </button>
      </form>

      <div className="space-y-4">
        {courses.map((course, index) => {
          const isEditing = editingId === course.id;
          const isBusy = busyId === course.id;

          return (
            <article
              key={course.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      aria-label="Course name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <input
                      aria-label="Provider"
                      type="text"
                      value={editProvider}
                      onChange={(e) => setEditProvider(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                  </div>
                  <input
                    aria-label="Certificate URL"
                    type="url"
                    value={editUrl}
                    onChange={(e) => setEditUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                  />
                  <AdminImagePicker
                    label="Certificate image"
                    currentUrl={clearEditImg ? null : course.image_url}
                    currentAlt={editAlt}
                    selectedFile={editFile}
                    onFileSelected={(file) => {
                      setEditFile(file);
                      if (file) setClearEditImg(false);
                    }}
                    onAltChange={setEditAlt}
                    onClearExisting={() => {
                      setClearEditImg(true);
                      setEditFile(null);
                    }}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(course)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-foreground)] px-3 py-1.5 text-xs font-medium text-[var(--color-background)]"
                    >
                      <Save className="h-3.5 w-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditFile(null);
                        setClearEditImg(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-foreground)]"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {course.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={course.image_url}
                        alt={course.image_alt || course.name}
                        className="h-14 w-24 shrink-0 rounded-md border border-[var(--color-border)] object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">
                        {course.name}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">{course.provider}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleMove(index, -1)}
                      disabled={index === 0}
                      aria-label="Move up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleMove(index, 1)}
                      disabled={index === courses.length - 1}
                      aria-label="Move down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(course.id);
                        setEditName(course.name);
                        setEditProvider(course.provider);
                        setEditUrl(course.certificate_url ?? "");
                        setEditAlt(course.image_alt ?? `${course.name} certificate`);
                        setEditFile(null);
                        setClearEditImg(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <ConfirmDeleteButton
                      label={course.name}
                      disabled={isBusy}
                      onConfirm={() => handleDelete(course)}
                    />
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
