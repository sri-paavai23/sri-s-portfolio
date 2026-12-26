"use client";

import { useState } from "react";
import {
  Brain,
  Code2,
  Database,
  Eye,
  Flame,
  FolderGit2,
  GitBranch,
  Globe,
  Layers,
  MessageSquareText,
  Plug,
  ScanEye,
  Send,
  Server,
  Table2,
  Terminal,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { SkillRow } from "@/types/portfolio";

interface SkillsFilterProps {
  skills: SkillRow[];
}

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code2,
  brain: Brain,
  message: MessageSquareText,
  eye: Eye,
  plug: Plug,
  flame: Flame,
  server: Server,
  globe: Globe,
  database: Database,
  table: Table2,
  layers: Layers,
  "git-branch": GitBranch,
  "folder-git": FolderGit2,
  terminal: Terminal,
  send: Send,
  trophy: Trophy,
  "scan-eye": ScanEye,
};

export function SkillsFilter({ skills }: SkillsFilterProps) {
  const [selected, setSelected] = useState<string>("All");

  const categories: string[] = [];
  for (const skill of skills) {
    if (!categories.includes(skill.category)) {
      categories.push(skill.category);
    }
  }

  const filterLabels = ["All", ...categories];
  const visibleSkills =
    selected === "All"
      ? skills
      : skills.filter((skill) => skill.category === selected);

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Filter skills by category"
        className="flex flex-wrap gap-2"
      >
        {filterLabels.map((label) => {
          const active = selected === label;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(label)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
                active
                  ? "bg-[var(--color-foreground)] text-[var(--color-background)]"
                  : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:border-[var(--color-foreground)]/30 hover:text-[var(--color-foreground)]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleSkills.map((skill) => {
          const Icon = ICON_MAP[skill.icon_key] ?? Code2;
          return (
            <li
              key={skill.id}
              className="flex h-full items-center gap-3.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-accent)]/40"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-accent)]">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--color-foreground)]">
                  {skill.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--color-muted)]">
                  {skill.category}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
