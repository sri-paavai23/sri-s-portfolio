import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  Mail,
  Phone,
  Trophy,
} from "lucide-react";
import { CopyButton } from "@/components/portfolio/CopyButton";
import { CourseCard } from "@/components/portfolio/CourseCard";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { SkillsFilter } from "@/components/portfolio/SkillsFilter";
import { Container } from "@/components/ui/Container";
import { ImageSlotPlaceholder } from "@/components/ui/ImageSlotPlaceholder";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Section } from "@/components/ui/Section";
import { loadPortfolioSnapshot } from "@/lib/supabase/portfolio-data";

export const dynamic = "force-dynamic";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function formatDisplayHost(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.host}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url;
  }
}

export default async function HomePage() {
  const {
    profile,
    skills,
    projects,
    courses,
    experience,
    education,
    activities,
  } = await loadPortfolioSnapshot();

  const phoneHref = profile.phone
    ? `tel:${profile.phone.replace(/[^\d+]/g, "")}`
    : null;
  const emailHref = profile.email ? `mailto:${profile.email}` : null;

  return (
    <>
      {/* Hero — photo prominent on right (above text on mobile) with soft emerald glow */}
      <section
        id="hero"
        className="relative flex min-h-[calc(100svh-4rem)] scroll-mt-16 items-center overflow-hidden py-10 lg:py-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px] bg-[radial-gradient(ellipse_60%_50%_at_70%_20%,rgba(52,211,153,0.12),transparent_70%)]"
        />

        <Container>
          <ScrollReveal>
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <h1 className="text-4xl font-bold tracking-tight text-[var(--color-foreground)] sm:text-5xl lg:text-6xl xl:text-[4rem]">
                  {profile.name}
                </h1>
                <p className="mt-4 text-lg font-medium text-[var(--color-muted)] sm:text-xl lg:text-2xl">
                  {profile.role}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-5 py-2.5 text-sm font-medium text-[var(--color-background)] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    <span>Projects</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#contact"
                    className="inline-flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-accent)]/50 hover:bg-[var(--color-muted-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  >
                    Contact
                  </a>
                </div>
              </div>

              <div className="order-1 lg:order-2 lg:col-span-5 lg:justify-self-end">
                <div className="relative mx-auto w-full max-w-[320px] sm:max-w-[360px] lg:mx-0 lg:w-[380px] xl:w-[420px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-3 -z-10 rounded-[2rem] bg-[var(--color-accent)]/20 blur-2xl"
                  />
                  <div className="relative aspect-[4/5] w-full max-h-[calc(100svh-10rem)] overflow-hidden rounded-3xl border border-[var(--color-accent)]/35 bg-[var(--color-surface)] shadow-[0_0_50px_-14px_rgba(52,211,153,0.45)]">
                    {profile.hero_image_url ? (
                      <Image
                        src={profile.hero_image_url}
                        alt={profile.hero_image_alt || profile.name}
                        fill
                        priority
                        sizes="(max-width: 640px) 320px, (max-width: 1024px) 360px, 420px"
                        className="object-cover"
                      />
                    ) : (
                      <ImageSlotPlaceholder
                        label="Hero photo"
                        hint="Portrait · Upload in /admin"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </Container>
      </section>

      {/* 01 About */}
      <Section id="about" index="01" title="About">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <div className="flex h-full items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
              <p className="text-base leading-relaxed text-[var(--color-foreground)] sm:text-lg">
                {profile.about}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] h-full w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
              {profile.about_image_url ? (
                <Image
                  src={profile.about_image_url}
                  alt={profile.about_image_alt || "About photo"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover"
                />
              ) : (
                <ImageSlotPlaceholder
                  label="About photo"
                  hint="Upload in /admin"
                  className="border border-dashed border-[var(--color-border)]"
                />
              )}
            </div>
          </div>
        </div>
      </Section>

      {/* 02 Skills */}
      <Section id="skills" index="02" title="Skills">
        <SkillsFilter skills={skills} />
      </Section>

      {/* 03 Courses */}
      <Section id="courses" index="03" title="Courses">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              name={course.name}
              provider={course.provider}
              certificateUrl={course.certificate_url}
              image={
                course.image_url
                  ? {
                      id: course.id,
                      url: course.image_url,
                      alt: course.image_alt || `${course.name} certificate`,
                    }
                  : null
              }
            />
          ))}
        </div>
      </Section>

      {/* 04 Projects */}
      <Section id="projects" index="04" title="Projects">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              index={String(idx + 1).padStart(2, "0")}
              name={project.name}
              description={project.description}
              tags={project.tags}
              images={(project.images ?? []).map((img) => ({
                id: img.id,
                url: img.url,
                alt: img.alt,
              }))}
            />
          ))}
        </div>
      </Section>

      {/* 05 Experience */}
      <Section id="experience" index="05" title="Experience">
        <div className="space-y-4">
          {experience.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-colors hover:border-[var(--color-accent)]/40"
            >
              <div className="grid grid-cols-1 items-center gap-6 p-6 lg:grid-cols-12">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:col-span-7">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-accent)]">
                      <Briefcase className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[var(--color-foreground)] sm:text-lg">
                        {item.role}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--color-muted)]">
                        {item.company}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-medium text-[var(--color-muted)]">
                    {item.period}
                  </span>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-muted-surface)]">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.image_alt || `${item.role} at ${item.company}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 420px"
                        className="object-cover"
                      />
                    ) : (
                      <ImageSlotPlaceholder
                        label="Experience image"
                        hint="Upload in /admin"
                      />
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* 06 Education */}
      <Section id="education" index="06" title="Education">
        <div className="space-y-4">
          {education.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-accent)]">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[var(--color-foreground)] sm:text-lg">
                    {item.degree}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">
                    {item.institution}
                  </p>
                  <p className="mt-2.5 inline-flex items-center rounded-md border border-[var(--color-border)] bg-[var(--color-muted-surface)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--color-foreground)]">
                    CGPA {item.cgpa}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-medium text-[var(--color-muted)]">
                {item.period}
              </span>
            </article>
          ))}
        </div>
      </Section>

      {/* 07 Activities */}
      <Section id="activities" index="07" title="Activities">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {activities.map((activity) => (
            <article
              key={activity.id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-colors hover:border-[var(--color-accent)]/40"
            >
              <div className="relative aspect-video w-full border-b border-[var(--color-border)] bg-[var(--color-muted-surface)]">
                {activity.image_url ? (
                  <Image
                    src={activity.image_url}
                    alt={activity.image_alt || activity.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 370px"
                    className="object-cover"
                  />
                ) : (
                  <ImageSlotPlaceholder
                    label="Activity image"
                    hint="Upload in /admin"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-accent)]">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[var(--color-foreground)]">
                    {activity.name}
                  </h3>
                  <p className="mt-1.5 text-xs font-medium text-[var(--color-muted)]">
                    {activity.detail}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* 08 Contact */}
      <Section id="contact" index="08" title="Contact" className="pb-24">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {profile.phone && phoneHref && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-accent)]/40">
              <a
                href={phoneHref}
                className="flex min-w-0 flex-1 items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-foreground)]">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--color-muted)]">Phone</p>
                  <p className="text-sm font-medium text-[var(--color-foreground)]">
                    {profile.phone}
                  </p>
                </div>
              </a>
              <CopyButton value={profile.phone} label="phone number" />
            </div>
          )}

          {profile.email && emailHref && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-accent)]/40">
              <a
                href={emailHref}
                className="flex min-w-0 flex-1 items-center gap-3.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent)]"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-foreground)]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--color-muted)]">Email</p>
                  <p className="break-all text-xs font-medium text-[var(--color-foreground)] sm:text-sm">
                    {profile.email}
                  </p>
                </div>
              </a>
              <CopyButton value={profile.email} label="email address" />
            </div>
          )}

          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-accent)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-foreground)]">
                  <GitHubIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--color-muted)]">GitHub</p>
                  <p className="truncate text-sm font-medium text-[var(--color-foreground)]">
                    {formatDisplayHost(profile.github_url)}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-foreground)]"
                aria-hidden="true"
              />
            </a>
          )}

          {profile.linkedin_url ? (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-accent)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-foreground)]">
                  <LinkedInIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[var(--color-muted)]">LinkedIn</p>
                  <p className="truncate text-sm font-medium text-[var(--color-foreground)]">
                    {formatDisplayHost(profile.linkedin_url)}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-foreground)]"
                aria-hidden="true"
              />
            </a>
          ) : (
            <div className="flex items-center gap-3.5 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-muted-surface)] text-[var(--color-foreground)]">
                <LinkedInIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--color-muted)]">LinkedIn</p>
                <p className="truncate font-mono text-sm text-[var(--color-muted)]">
                  [PASTE URL]
                </p>
              </div>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
