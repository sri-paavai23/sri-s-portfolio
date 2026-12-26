import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import {
  AdminSignOutButton,
  GitHubSignInButton,
} from "@/components/admin/AdminLoginClient";
import { Container } from "@/components/ui/Container";
import { checkAdminStatus } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

function getQueryErrorMessage(error?: string): string | null {
  switch (error) {
    case "oauth_failed":
      return "GitHub sign-in failed. Check your Supabase GitHub provider and redirect URLs.";
    case "missing_code":
      return "Missing OAuth authorization code. Please try signing in again.";
    case "unconfigured":
      return "Supabase environment variables are missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.";
    default:
      return null;
  }
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const adminCheck = await checkAdminStatus();
  if (adminCheck.status === "admin") {
    redirect("/admin");
  }

  const { error } = await searchParams;
  const queryError = getQueryErrorMessage(error);

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-foreground)]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[var(--color-muted)]">
            Sign in with GitHub to manage your portfolio content and images.
          </p>

          {adminCheck.status === "unconfigured" && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-900/60 bg-amber-950/40 p-3.5 text-sm text-amber-200"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Add <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>{" "}
                to <code className="font-mono text-xs">.env.local</code> first.
              </span>
            </div>
          )}

          {queryError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-900/60 bg-red-950/40 p-3.5 text-sm text-red-300"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{queryError}</span>
            </div>
          )}

          {adminCheck.status === "forbidden" ? (
            <div className="mt-6 space-y-4">
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-900/60 bg-red-950/40 p-4 text-sm text-red-200"
              >
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0 space-y-2">
                  <p className="font-medium">This account is not listed in public.admins.</p>
                  <p className="text-xs text-red-200/80">
                    If this is your account, add this User ID in Supabase SQL Editor:
                  </p>
                  <code className="block break-all rounded bg-black/40 p-2 font-mono text-xs text-[var(--color-accent)]">
                    {adminCheck.user.id}
                  </code>
                </div>
              </div>
              <div className="flex justify-center">
                <AdminSignOutButton />
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <GitHubSignInButton />
            </div>
          )}

          <div className="mt-6 border-t border-[var(--color-border)] pt-4 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[var(--color-muted)] transition-colors hover:text-[var(--color-foreground)]"
            >
              Back to portfolio
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
