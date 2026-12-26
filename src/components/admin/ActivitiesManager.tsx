"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { removePortfolioImage, uploadPortfolioImage } from "@/lib/supabase/storage";
import type { ActivityRow } from "@/types/portfolio";
import { AdminImagePicker } from "./AdminImagePicker";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

interface ActivitiesManagerProps {
  items: ActivityRow[];
  onChange: (next: ActivityRow[]) => void;
}

export function ActivitiesManager({ items, onChange }: ActivitiesManagerProps) {
  const [name, setName] = useState("");
  const [detail, setDetail] = useState("");
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newAlt, setNewAlt] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDetail, setEditDetail] = useState("");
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
    if (!name.trim() || !detail.trim()) {
      setError("Activity name and detail are required.");
      return;
    }

    setCreating(true);
    try {
      const supabase = createClient();
      const nextOrder =
        items.length > 0 ? Math.max(...items.map((i) => i.display_order)) + 1 : 0;

      let imageUrl: string | null = null;
      let imagePath: string | null = null;
      let imageAlt: string | null = null;

      if (newFile) {
        const uploaded = await uploadPortfolioImage(supabase, "activities", newFile);
        imageUrl = uploaded.url;
        imagePath = uploaded.path;
        imageAlt = newAlt.trim() || name.trim();
      }

      const { data, error: dbError } = await supabase
        .from("activities")
        .insert({
          name: name.trim(),
          detail: detail.trim(),
          image_url: imageUrl,
          image_path: imagePath,
          image_alt: imageAlt,
          display_order: nextOrder,
        })
        .select("*")
        .single();

      if (dbError || !data) {
        if (imagePath) await removePortfolioImage(supabase, imagePath);
        throw new Error(dbError?.message || "Failed to add activity.");
      }

      onChange([...items, data as ActivityRow]);
      setName("");
      setDetail("");
      setNewFile(null);
      setNewAlt("");
      setSuccess("Activity added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add activity.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSaveEdit(item: ActivityRow) {
    setBusyId(item.id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      let imageUrl = clearEditImg ? null : item.image_url;
      let imagePath = clearEditImg ? null : item.image_path;
      let imageAlt = clearEditImg ? null : editAlt.trim() || editName.trim();
      let oldPath: string | null =
        clearEditImg && item.image_path ? item.image_path : null;

      if (editFile) {
        const uploaded = await uploadPortfolioImage(supabase, "activities", editFile);
        oldPath = item.image_path;
        imageUrl = uploaded.url;
        imagePath = uploaded.path;
        imageAlt = editAlt.trim() || editName.trim();
      }

      const { data, error: dbError } = await supabase
        .from("activities")
        .update({
          name: editName.trim(),
          detail: editDetail.trim(),
          image_url: imageUrl,
          image_path: imagePath,
          image_alt: imageUrl ? imageAlt : null,
        })
        .eq("id", item.id)
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to update activity.");

      if (oldPath && oldPath !== imagePath) {
        await removePortfolioImage(supabase, oldPath);
      }

      onChange(items.map((x) => (x.id === item.id ? (data as ActivityRow) : x)));
      setEditingId(null);
      setEditFile(null);
      setClearEditImg(false);
      setSuccess("Activity updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update activity.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(item: ActivityRow) {
    setBusyId(item.id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("activities")
        .delete()
        .eq("id", item.id);
      if (dbError) throw new Error(dbError.message);

      if (item.image_path) await removePortfolioImage(supabase, item.image_path);
      onChange(items.filter((x) => x.id !== item.id));
      setSuccess("Activity deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete activity.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      await Promise.all(
        reordered.map((x, idx) =>
          supabase.from("activities").update({ display_order: idx }).eq("id", x.id)
        )
      );
      onChange(reordered.map((x, idx) => ({ ...x, display_order: idx })));
      setSuccess("Activities order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder activities.");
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
        <h2 className="text-base font-semibold text-[var(--color-foreground)]">
          Add activity
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="act-name" className="block text-xs font-medium text-[var(--color-muted)]">
              Name
            </label>
            <input
              id="act-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="act-detail" className="block text-xs font-medium text-[var(--color-muted)]">
              Role / Detail
            </label>
            <input
              id="act-detail"
              type="text"
              required
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Team Lead / Hackathon"
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
        </div>
        <AdminImagePicker
          label="Activity image (optional)"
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
          <span>Add Activity</span>
        </button>
      </form>

      <div className="space-y-4">
        {items.map((item, index) => {
          const isEditing = editingId === item.id;
          const isBusy = busyId === item.id;
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      aria-label="Activity name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <input
                      aria-label="Activity detail"
                      type="text"
                      value={editDetail}
                      onChange={(e) => setEditDetail(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                  </div>
                  <AdminImagePicker
                    label="Activity image"
                    currentUrl={clearEditImg ? null : item.image_url}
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
                      onClick={() => void handleSaveEdit(item)}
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
                    {item.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.image_url}
                        alt={item.image_alt || item.name}
                        className="h-14 w-24 shrink-0 rounded-md border border-[var(--color-border)] object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">{item.detail}</p>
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
                      disabled={index === items.length - 1}
                      aria-label="Move down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditName(item.name);
                        setEditDetail(item.detail);
                        setEditAlt(item.image_alt ?? item.name);
                        setEditFile(null);
                        setClearEditImg(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <ConfirmDeleteButton
                      label={item.name}
                      disabled={isBusy}
                      onConfirm={() => handleDelete(item)}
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
