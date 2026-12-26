// Edit your portfolio text and data directly in this file.
// Personal info, navigation links, and contact details live in src/config/site.ts.
// Images for Hero, About, Projects, Experience, and Activities are managed in /admin -> Images.

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  tags: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  cgpa: string;
}

export interface ActivityItem {
  name: string;
  detail: string;
}

export const portfolioData = {
  about: "Python is my core language; interested in AI/ML, Flutter, Dart.",
  skillGroups: [
    {
      label: "Core & AI/ML",
      items: ["Python", "Machine Learning", "NLP", "Computer Vision"],
    },
    {
      label: "Backend & APIs",
      items: ["API integration", "Flask", "FastAPI", "REST APIs"],
    },
    {
      label: "Databases",
      items: ["MySQL", "MariaDB", "MongoDB"],
    },
    {
      label: "Tools & Platforms",
      items: ["Git", "GitHub", "VS Code", "Postman", "Kaggle", "Roboflow"],
    },
  ] satisfies SkillGroup[],
  projects: [
    {
      id: "loading-z",
      name: "Loading_Z",
      description:
        "AI smart trolley: OpenCV product detection, voice interaction with NLP, speech-to-text and Gemini, ESP32-CAM hardware.",
      tags: ["OpenCV", "NLP", "Speech-to-Text", "Gemini", "ESP32-CAM"],
    },
    {
      id: "matrix-ai",
      name: "Matrix AI",
      description: "Pharmacy management: billing, inventory, stock tracking.",
      tags: ["Billing", "Inventory", "Stock Tracking"],
    },
  ] satisfies ProjectItem[],
  experience: [
    {
      role: "AIML Intern",
      company: "Nextskill Technology Pvt Ltd",
      period: "June 2026",
    },
  ] satisfies ExperienceItem[],
  education: [
    {
      degree: "B.E. CSE",
      institution: "Paavai Engineering College",
      period: "2024–2028",
      cgpa: "8",
    },
  ] satisfies EducationItem[],
  activities: [
    {
      name: "Talent Quest for India",
      detail: "Team Lead",
    },
    {
      name: "NeoNexus 36.1",
      detail: "Hackathon",
    },
    {
      name: "Pharmino Quest",
      detail: "Hackathon",
    },
  ] satisfies ActivityItem[],
};
