"use client";

import { useState } from "react";
import {
  Award,
  Briefcase,
  Code2,
  FolderKanban,
  GraduationCap,
  Trophy,
  User,
} from "lucide-react";
import type { PortfolioSnapshot } from "@/types/portfolio";
import { ActivitiesManager } from "./ActivitiesManager";
import { CoursesManager } from "./CoursesManager";
import { EducationManager } from "./EducationManager";
import { ExperienceManager } from "./ExperienceManager";
import { ProfileManager } from "./ProfileManager";
import { ProjectsManager } from "./ProjectsManager";
import { SkillsManager } from "./SkillsManager";

type TabKey =
  | "profile"
  | "skills"
  | "courses"
  | "projects"
  | "experience"
  | "education"
  | "activities";

const TABS: Array<{ key: TabKey; label: string; icon: typeof User }> = [
  { key: "profile", label: "Profile", icon: User },
  { key: "skills", label: "Skills", icon: Code2 },
  { key: "courses", label: "Courses", icon: Award },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "experience", label: "Experience", icon: Briefcase },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "activities", label: "Activities", icon: Trophy },
];

export function AdminDashboard({
  initialData,
}: {
  initialData: PortfolioSnapshot;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("profile");
  const [profile, setProfile] = useState(initialData.profile);
  const [skills, setSkills] = useState(initialData.skills);
  const [courses, setCourses] = useState(initialData.courses);
  const [projects, setProjects] = useState(initialData.projects);
  const [experience, setExperience] = useState(initialData.experience);
  const [education, setEducation] = useState(initialData.education);
  const [activities, setActivities] = useState(initialData.activities);

  return (
    <div className="space-y-6">
      {initialData.isFallback && initialData.errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-amber-900/60 bg-amber-950/40 px-4 py-3 text-sm text-amber-200"
        >
          Database warning: {initialData.errorMessage}
        </p>
      )}

      <div
        role="tablist"
        aria-label="Portfolio management sections"
        className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-4"
      >
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              id={`admin-tab-${key}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`admin-panel-${key}`}
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
                isActive
                  ? "bg-[var(--color-foreground)] text-[var(--color-background)]"
                  : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:bg-[var(--color-muted-surface)] hover:text-[var(--color-foreground)]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`admin-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`admin-tab-${activeTab}`}
      >
        {activeTab === "profile" && (
          <ProfileManager profile={profile} onChange={setProfile} />
        )}
        {activeTab === "skills" && (
          <SkillsManager skills={skills} onChange={setSkills} />
        )}
        {activeTab === "courses" && (
          <CoursesManager courses={courses} onChange={setCourses} />
        )}
        {activeTab === "projects" && (
          <ProjectsManager projects={projects} onChange={setProjects} />
        )}
        {activeTab === "experience" && (
          <ExperienceManager items={experience} onChange={setExperience} />
        )}
        {activeTab === "education" && (
          <EducationManager items={education} onChange={setEducation} />
        )}
        {activeTab === "activities" && (
          <ActivitiesManager items={activities} onChange={setActivities} />
        )}
      </div>
    </div>
  );
}
