"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { EducationRow } from "@/types/portfolio";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

interface EducationManagerProps {
  items: EducationRow[];
  onChange: (next: EducationRow[]) => void;
}

export function EducationManager({ items, onChange }: EducationManagerProps) {
  const [degree, setDegree] = useState("");
  const [institution, setInstitution] = useState("");
  const [period, setPeriod] = useState("");
  const [cgpa, setCgpa] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDegree, setEditDegree] = useState("");
  const [editInstitution, setEditInstitution] = useState("");
  const [editPeriod, setEditPeriod] = useState("");
  const [editCgpa, setEditCgpa] = useState("");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!degree.trim() || !institution.trim() || !period.trim() || !cgpa.trim()) {
      setError("All education fields are required.");
      return;
    }

    setCreating(true);
    try {
      const supabase = createClient();
      const nextOrder =
        items.length > 0 ? Math.max(...items.map((i) => i.display_order)) + 1 : 0;

      const { data, error: dbError } = await supabase
        .from("education")
        .insert({
          degree: degree.trim(),
          institution: institution.trim(),
          period: period.trim(),
          cgpa: cgpa.trim(),
          display_order: nextOrder,
        })
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to add education.");

      onChange([...items, data as EducationRow]);
      setDegree("");
      setInstitution("");
      setPeriod("");
      setCgpa("");
      setSuccess("Education added.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add education.");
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
        .from("education")
        .update({
          degree: editDegree.trim(),
          institution: editInstitution.trim(),
          period: editPeriod.trim(),
          cgpa: editCgpa.trim(),
        })
        .eq("id", id)
        .select("*")
        .single();

      if (dbError || !data) throw new Error(dbError?.message || "Failed to update education.");

      onChange(items.map((x) => (x.id === id ? (data as EducationRow) : x)));
      setEditingId(null);
      setSuccess("Education updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update education.");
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
      const { error: dbError } = await supabase.from("education").delete().eq("id", id);
      if (dbError) throw new Error(dbError.message);
      onChange(items.filter((x) => x.id !== id));
      setSuccess("Education deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete education.");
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
          supabase.from("education").update({ display_order: idx }).eq("id", x.id)
        )
      );
      onChange(reordered.map((x, idx) => ({ ...x, display_order: idx })));
      setSuccess("Education order updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder education.");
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
          Add education
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="edu-degree" className="block text-xs font-medium text-[var(--color-muted)]">
              Degree
            </label>
            <input
              id="edu-degree"
              type="text"
              required
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="edu-inst" className="block text-xs font-medium text-[var(--color-muted)]">
              Institution
            </label>
            <input
              id="edu-inst"
              type="text"
              required
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="edu-period" className="block text-xs font-medium text-[var(--color-muted)]">
              Period
            </label>
            <input
              id="edu-period"
              type="text"
              required
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
          <div>
            <label htmlFor="edu-cgpa" className="block text-xs font-medium text-[var(--color-muted)]">
              CGPA
            </label>
            <input
              id="edu-cgpa"
              type="text"
              required
              value={cgpa}
              onChange={(e) => setCgpa(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-4 py-2 text-sm font-medium text-[var(--color-background)] hover:opacity-85 disabled:opacity-60"
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>Add Education</span>
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item, index) => {
          const isEditing = editingId === item.id;
          const isBusy = busyId === item.id;
          return (
            <article
              key={item.id}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      aria-label="Degree"
                      type="text"
                      value={editDegree}
                      onChange={(e) => setEditDegree(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <input
                      aria-label="Institution"
                      type="text"
                      value={editInstitution}
                      onChange={(e) => setEditInstitution(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <input
                      aria-label="Period"
                      type="text"
                      value={editPeriod}
                      onChange={(e) => setEditPeriod(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                    <input
                      aria-label="CGPA"
                      type="text"
                      value={editCgpa}
                      onChange={(e) => setEditCgpa(e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)]"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveEdit(item.id)}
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
                    <p className="text-sm font-semibold text-[var(--color-foreground)]">
                      {item.degree}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {item.institution} · {item.period} · CGPA {item.cgpa}
                    </p>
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
                        setEditDegree(item.degree);
                        setEditInstitution(item.institution);
                        setEditPeriod(item.period);
                        setEditCgpa(item.cgpa);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-muted-surface)]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <ConfirmDeleteButton
                      label={item.degree}
                      disabled={isBusy}
                      onConfirm={() => handleDelete(item.id)}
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
