"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { SkillRow } from "@/types/portfolio";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

const ICON_OPTIONS = [
  { value: "code", label: "Code" },
  { value: "brain", label: "Brain (ML/AI)" },
  { value: "message", label: "Message (NLP)" },
  { value: "eye", label: "Eye (Vision)" },
  { value: "plug", label: "Plug (API)" },
  { value: "flame", label: "Flame (Flask)" },
  { value: "server", label: "Server" },
  { value: "globe", label: "Globe (Web/REST)" },
  { value: "database", label: "Database" },
  { value: "table", label: "Table" },
  { value: "layers", label: "Layers" },
  { value: "git-branch", label: "Git Branch" },
  { value: "folder-git", label: "Git Repo" },
  { value: "terminal", label: "Terminal" },
  { value: "send", label: "Send (Postman)" },
  { value: "trophy", label: "Trophy (Kaggle)" },
  { value: "scan-eye", label: "Scan Eye (Roboflow)" },
];

interface SkillsManagerProps {
  skills: SkillRow[];
  onChange: (next: SkillRow[]) => void;
}

export function SkillsManager({ skills, onChange }: SkillsManagerProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Core & AI/ML");
  const [iconKey, setIconKey] = useState("code");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editIconKey, setEditIconKey] = useState("code");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!name.trim() || !category.trim()) {
      setError("Skill name and category are required.");
      return;
    }

    setCreating(true);
    try {
      const supabase = createClient();
      const nextOrder =
        skills.length > 0
          ? Math.max(...skills.map((s) => s.display_order)) + 1
          : 0;

      const { data, error: dbError } = await supabase
        .from("skills")
        .insert({
          name: name.trim(),
          category: category.trim(),
          icon_key: iconKey,
          display_order: nextOrder,
        })
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to add skill.");

      onChange([...skills, data as SkillRow]);
      setName("");
      setSuccess("Skill added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add skill.");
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
        .from("skills")
        .update({
          name: editName.trim(),
          category: editCategory.trim(),
          icon_key: editIconKey,
        })
        .eq("id", id)
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to update skill.");

      onChange(skills.map((s) => (s.id === id ? (data as SkillRow) : s)));
      setEditingId(null);
      setSuccess("Skill updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update skill.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("skills").delete().eq("id", id);
      if (dbError) throw new Error(dbError.message);
      onChange(skills.filter((s) => s.id !== id));
      setSuccess("Skill deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete skill.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= skills.length) return;
    const reordered = [...skills];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    setError("");
    setSuccess("");
    try {
      const supabase = createClient();
      await Promise.all(
        reordered.map((item, idx) =>
          supabase.from("skills").update({ display_order: idx }).eq("id", item.id)
        )
      );
      onChange(reordered.map((item, idx) => ({ ...item, display_order: idx })));
      setSuccess("Skill order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder skills.");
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
        <h2 className="text-base font-semibold text-[var(--color-foreground)]">Add skill</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="skill-name" className="block text-xs font-medium text-[var(--color-muted)]">
              Name
            </label>
            <input
              id="skill-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="skill-cat" className="block text-xs font-medium text-[var(--color-muted)]">
              Category
            </label>
            <input
              id="skill-cat"
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="skill-icon" className="block text-xs font-medium text-[var(--color-muted)]">
              Icon
            </label>
            <select
              id="skill-icon"
              value={iconKey}
              onChange={(e) => setIconKey(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 py-2 text-sm font-medium text-[var(--color-background)] hover:opacity-85 disabled:opacity-60"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>Add Skill</span>
        </button>
      </form>

      <ul className="space-y-3">
        {skills.map((skill, index) => {
          const isEditing = editingId === skill.id;
          const isBusy = busyId === skill.id;
          return (
            <li
              key={skill.id}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      aria-label="Skill name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <input
                      aria-label="Skill category"
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <select
                      aria-label="Skill icon"
                      value={editIconKey}
                      onChange={(e) => setEditIconKey(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(skill.id)}
                      disabled={isBusy}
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
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-foreground)]">
                      {skill.name}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">{skill.category}</p>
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
                      disabled={index === skills.length - 1}
                      aria-label="Move down"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(skill.id);
                        setEditName(skill.name);
                        setEditCategory(skill.category);
                        setEditIconKey(skill.icon_key);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <ConfirmDeleteButton
                      label={skill.name}
                      disabled={isBusy}
                      onConfirm={() => handleDelete(skill.id)}
                    />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
