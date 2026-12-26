import type { User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "./server";

export type AdminCheckResult =
  | { status: "unconfigured"; user: null }
  | { status: "unauthenticated"; user: null }
  | { status: "forbidden"; user: User }
  | { status: "admin"; user: User };

/**
 * Verifies the active user via supabase.auth.getUser() (never trusts raw cookie
 * claims from getSession) and checks whether user.id exists in public.admins.
 */
export async function checkAdminStatus(): Promise<AdminCheckResult> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { status: "unconfigured", user: null };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "unauthenticated", user: null };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return { status: "forbidden", user };
  }

  return { status: "admin", user };
}
