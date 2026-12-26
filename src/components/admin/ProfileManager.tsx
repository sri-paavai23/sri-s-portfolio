"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  isSafeHttpUrl,
  removePortfolioImage,
  uploadPortfolioImage,
} from "@/lib/supabase/storage";
import type { ProfileRow } from "@/types/portfolio";
import { AdminImagePicker } from "./AdminImagePicker";

interface ProfileManagerProps {
  profile: ProfileRow;
  onChange: (next: ProfileRow) => void;
}

export function ProfileManager({ profile, onChange }: ProfileManagerProps) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [about, setAbout] = useState(profile.about);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const [githubUrl, setGithubUrl] = useState(profile.github_url ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedin_url ?? "");

  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [heroAlt, setHeroAlt] = useState(profile.hero_image_alt ?? profile.name);
  const [clearHero, setClearHero] = useState(false);

  const [aboutFile, setAboutFile] = useState<File | null>(null);
  const [aboutAlt, setAboutAlt] = useState(profile.about_image_alt ?? "About photo");
  const [clearAbout, setClearAbout] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !role.trim() || !about.trim()) {
      setError("Name, role, and about text are required.");
      return;
    }

    if (githubUrl.trim() && !isSafeHttpUrl(githubUrl.trim())) {
      setError("GitHub URL must start with https:// or http://.");
      return;
    }
    if (linkedinUrl.trim() && !isSafeHttpUrl(linkedinUrl.trim())) {
      setError("LinkedIn URL must start with https:// or http://.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();

      let heroUrl = clearHero ? null : profile.hero_image_url;
      let heroPath = clearHero ? null : profile.hero_image_path;
      let nextHeroAlt = clearHero ? null : heroAlt.trim() || name.trim();

      let aboutUrl = clearAbout ? null : profile.about_image_url;
      let aboutPath = clearAbout ? null : profile.about_image_path;
      let nextAboutAlt = clearAbout ? null : aboutAlt.trim() || "About photo";

      const pathsToRemove: string[] = [];

      if (clearHero && profile.hero_image_path) {
        pathsToRemove.push(profile.hero_image_path);
      }
      if (heroFile) {
        const uploaded = await uploadPortfolioImage(supabase, "hero", heroFile);
        if (profile.hero_image_path) pathsToRemove.push(profile.hero_image_path);
        heroUrl = uploaded.url;
        heroPath = uploaded.path;
        nextHeroAlt = heroAlt.trim() || name.trim();
      }

      if (clearAbout && profile.about_image_path) {
        pathsToRemove.push(profile.about_image_path);
      }
      if (aboutFile) {
        const uploaded = await uploadPortfolioImage(supabase, "about", aboutFile);
        if (profile.about_image_path) pathsToRemove.push(profile.about_image_path);
        aboutUrl = uploaded.url;
        aboutPath = uploaded.path;
        nextAboutAlt = aboutAlt.trim() || "About photo";
      }

      const payload = {
        id: 1,
        name: name.trim(),
        role: role.trim(),
        about: about.trim(),
        phone: phone.trim() || null,
        email: email.trim() || null,
        github_url: githubUrl.trim() || null,
        linkedin_url: linkedinUrl.trim() || null,
        hero_image_url: heroUrl,
        hero_image_path: heroPath,
        hero_image_alt: heroUrl ? nextHeroAlt : null,
        about_image_url: aboutUrl,
        about_image_path: aboutPath,
        about_image_alt: aboutUrl ? nextAboutAlt : null,
      };

      const { data, error: dbError } = await supabase
        .from("profile")
        .upsert(payload, { onConflict: "id" })
        .select("*")
        .single();

      if (dbError || !data) {
        throw new Error(dbError?.message || "Failed to save profile.");
      }

      for (const oldPath of pathsToRemove) {
        await removePortfolioImage(supabase, oldPath);
      }

      onChange(data as ProfileRow);
      setHeroFile(null);
      setAboutFile(null);
      setClearHero(false);
      setClearAbout(false);
      setSuccess("Profile saved. Changes are live on your portfolio.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-[var(--color-foreground)]">
          Profile &amp; Contact
        </h2>
        <p className="mt-0.5 text-xs text-[var(--color-muted)]">
          Updates the Hero, About, Contact, Navbar, and Footer live.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </p>
      )}
      {success && (
        <p
          role="status"
          className="rounded-lg border border-emerald-900/60 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300"
        >
          {success}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prof-name" className="block text-xs font-medium text-[var(--color-muted)]">
            Name
          </label>
          <input
            id="prof-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="prof-role" className="block text-xs font-medium text-[var(--color-muted)]">
            Role / Title
          </label>
          <input
            id="prof-role"
            type="text"
            required
            maxLength={200}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="prof-about" className="block text-xs font-medium text-[var(--color-muted)]">
          About text
        </label>
        <textarea
          id="prof-about"
          rows={4}
          required
          maxLength={3000}
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          className="mt-1.5 w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prof-phone" className="block text-xs font-medium text-[var(--color-muted)]">
            Phone
          </label>
          <input
            id="prof-phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="prof-email" className="block text-xs font-medium text-[var(--color-muted)]">
            Email
          </label>
          <input
            id="prof-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="prof-github" className="block text-xs font-medium text-[var(--color-muted)]">
            GitHub URL
          </label>
          <input
            id="prof-github"
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/..."
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="prof-linkedin" className="block text-xs font-medium text-[var(--color-muted)]">
            LinkedIn URL (optional)
          </label>
          <input
            id="prof-linkedin"
            type="url"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            placeholder="https://linkedin.com/in/..."
            className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm text-[var(--color-foreground)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-6 border-t border-[var(--color-border)] pt-6 lg:grid-cols-2">
        <AdminImagePicker
          label="Hero photo"
          currentUrl={clearHero ? null : profile.hero_image_url}
          currentAlt={heroAlt}
          selectedFile={heroFile}
          onFileSelected={(file) => {
            setHeroFile(file);
            if (file) setClearHero(false);
          }}
          onAltChange={setHeroAlt}
          onClearExisting={() => {
            setClearHero(true);
            setHeroFile(null);
          }}
        />

        <AdminImagePicker
          label="About photo"
          currentUrl={clearAbout ? null : profile.about_image_url}
          currentAlt={aboutAlt}
          selectedFile={aboutFile}
          onFileSelected={(file) => {
            setAboutFile(file);
            if (file) setClearAbout(false);
          }}
          onAltChange={setAboutAlt}
          onClearExisting={() => {
            setClearAbout(true);
            setAboutFile(null);
          }}
        />
      </div>

      <div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-foreground)] px-5 py-2.5 text-sm font-medium text-[var(--color-background)] hover:opacity-85 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{saving ? "Saving..." : "Save Profile"}</span>
        </button>
      </div>
    </form>
  );
}
