export interface ProfileRow {
  id: number;
  name: string;
  role: string;
  about: string;
  phone: string | null;
  email: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  hero_image_url: string | null;
  hero_image_path: string | null;
  hero_image_alt: string | null;
  about_image_url: string | null;
  about_image_path: string | null;
  about_image_alt: string | null;
  updated_at?: string;
}

export interface SkillRow {
  id: string;
  name: string;
  category: string;
  icon_key: string;
  display_order: number;
}

export interface ProjectImageRow {
  id: string;
  project_id: string;
  url: string;
  storage_path: string;
  alt: string;
  display_order: number;
}

export interface ProjectRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  tags: string[];
  display_order: number;
  images?: ProjectImageRow[];
}

export interface CourseRow {
  id: string;
  slug: string;
  name: string;
  provider: string;
  certificate_url: string | null;
  image_url: string | null;
  image_path: string | null;
  image_alt: string | null;
  display_order: number;
}

export interface ExperienceRow {
  id: string;
  role: string;
  company: string;
  period: string;
  image_url: string | null;
  image_path: string | null;
  image_alt: string | null;
  display_order: number;
}

export interface EducationRow {
  id: string;
  degree: string;
  institution: string;
  period: string;
  cgpa: string;
  display_order: number;
}

export interface ActivityRow {
  id: string;
  name: string;
  detail: string;
  image_url: string | null;
  image_path: string | null;
  image_alt: string | null;
  display_order: number;
}

export interface PortfolioSnapshot {
  profile: ProfileRow;
  skills: SkillRow[];
  projects: ProjectRow[];
  courses: CourseRow[];
  experience: ExperienceRow[];
  education: EducationRow[];
  activities: ActivityRow[];
  isFallback: boolean;
  errorMessage: string | null;
}
