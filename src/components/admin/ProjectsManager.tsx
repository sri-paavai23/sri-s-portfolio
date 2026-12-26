"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  removePortfolioImage,
  slugifyText,
  uploadPortfolioImage,
} from "@/lib/supabase/storage";
import type { ProjectImageRow, ProjectRow } from "@/types/portfolio";
import { AdminImagePicker } from "./AdminImagePicker";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

interface ProjectsManagerProps {
  projects: ProjectRow[];
  onChange: (next: ProjectRow[]) => void;
}

export function ProjectsManager({ projects, onChange }: ProjectsManagerProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTagsText, setEditTagsText] = useState("");

  // Per-project image upload state
  const [imageFiles, setImageFiles] = useState<Record<string, File | null>>({});
  const [imageAlts, setImageAlts] = useState<Record<string, string>>({});
  const [uploadingProjectId, setUploadingProjectId] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function parseTags(raw: string): string[] {
    return raw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!name.trim() || !description.trim()) {
      setError("Project name and description are required.");
      return;
    }

    setCreating(true);
    try {
      const supabase = createClient();
      const nextOrder =
        projects.length > 0
          ? Math.max(...projects.map((p) => p.display_order)) + 1
          : 0;
      const slug = `${slugifyText(name)}-${Date.now().toString(36).slice(-4)}`;

      const { data, error: dbError } = await supabase
        .from("projects")
        .insert({
          slug,
          name: name.trim(),
          description: description.trim(),
          tags: parseTags(tagsText),
          display_order: nextOrder,
        })
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to add project.");

      onChange([...projects, { ...(data as ProjectRow), images: [] }]);
      setName("");
      setDescription("");
      setTagsText("");
      setSuccess("Project added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add project.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(id: string) {
    setBusyId(id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      const { data, error: dbError } = await supabase
        .from("projects")
        .update({
          name: editName.trim(),
          description: editDescription.trim(),
          tags: parseTags(editTagsText),
        })
        .eq("id", id)
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to update project.");

      onChange(
        projects.map((p) =>
          p.id === id ? { ...(data as ProjectRow), images: p.images ?? [] } : p
        )
      );
      setEditingId(null);
      setSuccess("Project updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update project.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteProject(project: ProjectRow) {
    setBusyId(project.id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("projects")
        .delete()
        .eq("id", project.id);
      if (dbError) throw new Error(dbError.message);

      for (const img of project.images ?? []) {
        await removePortfolioImage(supabase, img.storage_path);
      }

      onChange(projects.filter((p) => p.id !== project.id));
      setSuccess("Project deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete project.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMoveProject(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const reordered = [...projects];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      await Promise.all(
        reordered.map((item, idx) =>
          supabase.from("projects").update({ display_order: idx }).eq("id", item.id)
        )
      );
      onChange(reordered.map((item, idx) => ({ ...item, display_order: idx })));
      setSuccess("Project order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder projects.");
    }
  }

  async function handleUploadProjectImage(project: ProjectRow) {
    const file = imageFiles[project.id];
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    const alt = (imageAlts[project.id] ?? "").trim() || `${project.name} screenshot`;
    setUploadingProjectId(project.id);
    setError("");
    setSuccess("");

    try {
      const supabase = createClient();
      const uploaded = await uploadPortfolioImage(
        supabase,
        `projects/${project.slug}`,
        file
      );
      const currentImages = project.images ?? [];
      const nextOrder =
        currentImages.length > 0
          ? Math.max(...currentImages.map((img) => img.display_order)) + 1
          : 0;

      const { data, error: dbError } = await supabase
        .from("project_images")
        .insert({
          project_id: project.id,
          url: uploaded.url,
          storage_path: uploaded.path,
          alt,
          display_order: nextOrder,
        })
        .select("*")
        .single();

      if (dbError || !data) {
        await removePortfolioImage(supabase, uploaded.path);
        throw new Error(dbError?.message || "Failed to save image record.");
      }

      onChange(
        projects.map((p) =>
          p.id === project.id
            ? { ...p, images: [...(p.images ?? []), data as ProjectImageRow] }
            : p
        )
      );
      setImageFiles((prev) => ({ ...prev, [project.id]: null }));
      setImageAlts((prev) => ({ ...prev, [project.id]: "" }));
      setSuccess("Project image uploaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload project image.");
    } finally {
      setUploadingProjectId(null);
    }
  }

  async function handleDeleteProjectImage(
    project: ProjectRow,
    image: ProjectImageRow
  ) {
    setBusyId(image.id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("project_images")
        .delete()
        .eq("id", image.id);
      if (dbError) throw new Error(dbError.message);

      await removePortfolioImage(supabase, image.storage_path);
      onChange(
        projects.map((p) =>
          p.id === project.id
            ? { ...p, images: (p.images ?? []).filter((img) => img.id !== image.id) }
            : p
        )
      );
      setSuccess("Project image deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete project image.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMoveProjectImage(
    project: ProjectRow,
    index: number,
    direction: -1 | 1
  ) {
    const imgs = [...(project.images ?? [])];
    const target = index + direction;
    if (target < 0 || target >= imgs.length) return;
    [imgs[index], imgs[target]] = [imgs[target], imgs[index]];

    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      await Promise.all(
        imgs.map((img, idx) =>
          supabase
            .from("project_images")
            .update({ display_order: idx })
            .eq("id", img.id)
        )
      );
      onChange(
        projects.map((p) =>
          p.id === project.id
            ? { ...p, images: imgs.map((img, idx) => ({ ...img, display_order: idx })) }
            : p
        )
      );
      setSuccess("Project image order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder images.");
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
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
      >
        <h2 className="text-base font-semibold text-[var(--color-foreground)]">
          Add project
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="proj-name" className="block text-xs font-medium text-[var(--color-muted)]">
              Name
            </label>
            <input
              id="proj-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="proj-tags" className="block text-xs font-medium text-[var(--color-muted)]">
              Tags (comma-separated)
            </label>
            <input
              id="proj-tags"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="OpenCV, NLP, ESP32-CAM"
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor="proj-desc" className="block text-xs font-medium text-[var(--color-muted)]">
            Description
          </label>
          <textarea
            id="proj-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 py-2 text-sm font-medium text-[var(--color-background)] hover:opacity-85 disabled:opacity-60"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>Add Project</span>
        </button>
      </form>

      <div className="space-y-6">
        {projects.map((project, index) => {
          const isEditing = editingId === project.id;
          const imgs = project.images ?? [];

          return (
            <article
              key={project.id}
              className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
            >
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      aria-label="Project name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <input
                      aria-label="Project tags"
                      type="text"
                      value={editTagsText}
                      onChange={(e) => setEditTagsText(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                  </div>
                  <textarea
                    aria-label="Project description"
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(project.id)}
                      disabled={busyId === project.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-foreground)] px-3 py-1.5 text-xs font-medium text-[var(--color-background)]"
                    >
                      <Save className="h-3.5 w-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-foreground)]"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-[var(--color-foreground)]">
                      {project.name}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">
                      {project.description}
                    </p>
                    {project.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-[var(--color-border)] bg-[var(--color-muted-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-foreground)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleMoveProject(index, -1)}
                      disabled={index === 0}
                      aria-label="Move project up"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleMoveProject(index, 1)}
                      disabled={index === projects.length - 1}
                      aria-label="Move project down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(project.id);
                        setEditName(project.name);
                        setEditDescription(project.description);
                        setEditTagsText(project.tags.join(", "));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <ConfirmDeleteButton
                      label={project.name}
                      disabled={busyId === project.id}
                      onConfirm={() => handleDeleteProject(project)}
                    />
                  </div>
                </div>
              )}

              {/* Project images (first = cover, rest = gallery) */}
              <div className="space-y-4 border-t border-[var(--color-border)] pt-4">
                <p className="text-xs font-medium text-[var(--color-muted)]">
                  Images (first image is the 16:9 cover; remaining images appear in the gallery)
                </p>

                {imgs.length > 0 && (
                  <ul className="space-y-2.5">
                    {imgs.map((img, imgIdx) => (
                      <li
                        key={img.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={img.alt}
                            className="h-14 w-24 shrink-0 rounded-md border border-[var(--color-border)] object-cover"
                          />
                          <div className="min-w-0">
                            <span className="rounded bg-[var(--color-muted-surface)] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[var(--color-accent)]">
                              {imgIdx === 0 ? "Cover" : `Gallery ${imgIdx}`}
                            </span>
                            <p className="mt-1 truncate text-xs text-[var(--color-foreground)]">
                              {img.alt}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleMoveProjectImage(project, imgIdx, -1)}
                            disabled={imgIdx === 0}
                            aria-label="Move image up"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleMoveProjectImage(project, imgIdx, 1)}
                            disabled={imgIdx === imgs.length - 1}
                            aria-label="Move image down"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <ConfirmDeleteButton
                            label={img.alt}
                            disabled={busyId === img.id}
                            onConfirm={() => handleDeleteProjectImage(project, img)}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="space-y-3">
                  <AdminImagePicker
                    label={`Upload image for ${project.name}`}
                    currentUrl={null}
                    currentAlt={imageAlts[project.id] ?? ""}
                    selectedFile={imageFiles[project.id] ?? null}
                    onFileSelected={(file) =>
                      setImageFiles((prev) => ({ ...prev, [project.id]: file }))
                    }
                    onAltChange={(alt) =>
                      setImageAlts((prev) => ({ ...prev, [project.id]: alt }))
                    }
                  />
                  {imageFiles[project.id] && (
                    <button
                      type="button"
                      onClick={() => void handleUploadProjectImage(project)}
                      disabled={uploadingProjectId === project.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 py-2 text-xs font-medium text-[var(--color-background)] hover:opacity-85 disabled:opacity-60"
                    >
                      {uploadingProjectId === project.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>Upload to {project.name}</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
