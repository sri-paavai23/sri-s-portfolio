import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminSignOutButton } from "@/components/admin/AdminLoginClient";
import { Container } from "@/components/ui/Container";
import { checkAdminStatus } from "@/lib/supabase/auth";
import { loadPortfolioSnapshot } from "@/lib/supabase/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const adminCheck = await checkAdminStatus();
  if (adminCheck.status !== "admin") {
    redirect("/admin/login");
  }

  const snapshot = await loadPortfolioSnapshot();
  const displayName =
    (adminCheck.user.user_metadata?.user_name as string | undefined) ||
    (adminCheck.user.user_metadata?.full_name as string | undefined) ||
    adminCheck.user.email ||
    "Admin";

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="mb-8 flex flex-col gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-foreground)] sm:text-3xl">
              Admin
            </h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Signed in as{" "}
              <span className="font-medium text-[var(--color-foreground)]">
                {displayName}
              </span>
            </p>
          </div>
          <AdminSignOutButton />
        </div>

        <AdminDashboard initialData={snapshot} />
      </Container>
    </section>
  );
}
