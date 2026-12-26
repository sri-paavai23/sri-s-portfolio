import { siteConfig } from "@/config/site";
import { portfolioData } from "@/data/portfolio";
import { INITIAL_COURSES } from "@/lib/seed-courses";
import type {
  ActivityRow,
  CourseRow,
  EducationRow,
  ExperienceRow,
  PortfolioSnapshot,
  ProfileRow,
  ProjectImageRow,
  ProjectRow,
  SkillRow,
} from "@/types/portfolio";
import { createServerSupabaseClient } from "./server";

const SKILL_ICON_KEYS: Record<string, string> = {
  Python: "code",
  "Machine Learning": "brain",
  NLP: "message",
  "Computer Vision": "eye",
  "API integration": "plug",
  Flask: "flame",
  FastAPI: "server",
  "REST APIs": "globe",
  MySQL: "database",
  MariaDB: "table",
  MongoDB: "layers",
  Git: "git-branch",
  GitHub: "folder-git",
  "VS Code": "terminal",
  Postman: "send",
  Kaggle: "trophy",
  Roboflow: "scan-eye",
};

export function buildFallbackSnapshot(
  errorMessage: string | null = null
): PortfolioSnapshot {
  const profile: ProfileRow = {
    id: 1,
    name: siteConfig.name,
    role: siteConfig.role,
    about: portfolioData.about,
    phone: siteConfig.contact.phoneDisplay,
    email: siteConfig.contact.email,
    github_url: siteConfig.contact.github,
    linkedin_url: null,
    hero_image_url: null,
    hero_image_path: null,
    hero_image_alt: null,
    about_image_url: null,
    about_image_path: null,
    about_image_alt: null,
  };

  let skillOrder = 0;
  const skills: SkillRow[] = portfolioData.skillGroups.flatMap((group) =>
    group.items.map((name) => ({
      id: `fallback-skill-${skillOrder}`,
      name,
      category: group.label,
      icon_key: SKILL_ICON_KEYS[name] ?? "code",
      display_order: skillOrder++,
    }))
  );

  const projects: ProjectRow[] = portfolioData.projects.map((p, idx) => ({
    id: p.id,
    slug: p.id,
    name: p.name,
    description: p.description,
    tags: p.tags,
    display_order: idx,
    images: [],
  }));

  const courses: CourseRow[] = INITIAL_COURSES.map((c, idx) => ({
    id: c.slug,
    slug: c.slug,
    name: c.name,
    provider: c.provider,
    certificate_url: c.certificateUrl,
    image_url: null,
    image_path: null,
    image_alt: null,
    display_order: idx,
  }));

  const experience: ExperienceRow[] = portfolioData.experience.map((e, idx) => ({
    id: `fallback-exp-${idx}`,
    role: e.role,
    company: e.company,
    period: e.period,
    image_url: null,
    image_path: null,
    image_alt: null,
    display_order: idx,
  }));

  const education: EducationRow[] = portfolioData.education.map((e, idx) => ({
    id: `fallback-edu-${idx}`,
    degree: e.degree,
    institution: e.institution,
    period: e.period,
    cgpa: e.cgpa,
    display_order: idx,
  }));

  const activities: ActivityRow[] = portfolioData.activities.map((a, idx) => ({
    id: `fallback-act-${idx}`,
    name: a.name,
    detail: a.detail,
    image_url: null,
    image_path: null,
    image_alt: null,
    display_order: idx,
  }));

  return {
    profile,
    skills,
    projects,
    courses,
    experience,
    education,
    activities,
    isFallback: true,
    errorMessage,
  };
}

/**
 * Loads the full portfolio snapshot from Supabase Postgres.
 * Falls back cleanly to the static starter content if env vars are missing
 * or a Supabase query fails so the public website always remains usable.
 */
export async function loadPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const fallback = buildFallbackSnapshot();
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return fallback;
  }

  try {
    const [
      profileRes,
      skillsRes,
      projectsRes,
      projectImagesRes,
      coursesRes,
      experienceRes,
      educationRes,
      activitiesRes,
    ] = await Promise.all([
      supabase.from("profile").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("skills")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("projects")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("project_images")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("courses")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("experience")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("education")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("activities")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

    const firstError =
      profileRes.error ||
      skillsRes.error ||
      projectsRes.error ||
      projectImagesRes.error ||
      coursesRes.error ||
      experienceRes.error ||
      educationRes.error ||
      activitiesRes.error;

    if (firstError) {
      console.error("[loadPortfolioSnapshot] Supabase query error:", firstError.message);
      return buildFallbackSnapshot(firstError.message);
    }

    const imagesByProject = new Map<string, ProjectImageRow[]>();
    for (const img of (projectImagesRes.data ?? []) as ProjectImageRow[]) {
      const list = imagesByProject.get(img.project_id) ?? [];
      list.push(img);
      imagesByProject.set(img.project_id, list);
    }

    const projects = ((projectsRes.data ?? []) as ProjectRow[]).map((p) => ({
      ...p,
      tags: Array.isArray(p.tags) ? p.tags : [],
      images: imagesByProject.get(p.id) ?? [],
    }));

    return {
      profile: (profileRes.data as ProfileRow | null) ?? fallback.profile,
      skills: (skillsRes.data ?? []) as SkillRow[],
      projects,
      courses: (coursesRes.data ?? []) as CourseRow[],
      experience: (experienceRes.data ?? []) as ExperienceRow[],
      education: (educationRes.data ?? []) as EducationRow[],
      activities: (activitiesRes.data ?? []) as ActivityRow[],
      isFallback: false,
      errorMessage: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load Supabase data.";
    console.error("[loadPortfolioSnapshot] Unexpected error:", message);
    return buildFallbackSnapshot(message);
  }
}
