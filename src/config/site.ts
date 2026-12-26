export interface NavItem {
  label: string;
  href: string;
  id: string;
}

function resolveSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const trimmed = candidate.trim();
    if (!trimmed) continue;
    const withProtocol =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed}`;
    try {
      return new URL(withProtocol).origin;
    } catch {
      continue;
    }
  }

  return "http://localhost:3000";
}

export const siteConfig = {
  name: "Srinivasan V",
  shortName: "SV",
  role: "Aspiring AI Engineer | Android Developer",
  title: "Srinivasan V — Aspiring AI Engineer | Android Developer",
  description: "Aspiring AI Engineer | Android Developer",
  url: resolveSiteUrl(),
  navItems: [
    { label: "About", href: "#about", id: "about" },
    { label: "Skills", href: "#skills", id: "skills" },
    { label: "Courses", href: "#courses", id: "courses" },
    { label: "Projects", href: "#projects", id: "projects" },
    { label: "Experience", href: "#experience", id: "experience" },
    { label: "Education", href: "#education", id: "education" },
    { label: "Activities", href: "#activities", id: "activities" },
    { label: "Contact", href: "#contact", id: "contact" },
  ] satisfies NavItem[],
  contact: {
    phoneDisplay: "+91 90929 67715",
    phoneHref: "tel:+919092967715",
    email: "srinivasanvenkadesan23@gmail.com",
    emailHref: "mailto:srinivasanvenkadesan23@gmail.com",
    github: "https://github.com/sri-paavai23",
  },
};
