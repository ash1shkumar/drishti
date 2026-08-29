import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Role } from "./types";

/**
 * Ensures the user is authenticated and has one of the allowed roles.
 * Redirects to the login page or an appropriate dashboard if unauthorized.
 */
export async function requireRole(allowedRoles: Role[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, employee_id")
    .eq("id", user.id)
    .single();

  if (!profile || !allowedRoles.includes(profile.role as Role)) {
    // If they have a valid role but tried to access an unauthorized route, send them to their own dashboard
    if (profile?.role) {
      const roleRoutes: Record<string, string> = {
        "system-admin": "/admin",
        "station-master": "/station-master",
        "control-operator": "/control-operator",
        "maintenance-lead": "/maintenance",
        "safety-officer": "/safety"
      };
      redirect(roleRoutes[profile.role as string] || "/");
    }
    
    // Otherwise redirect to landing page
    redirect("/");
  }

  return { user, profile };
}

/**
 * Checks if the user is authenticated. If they are, redirect them to their respective workspace.
 * Used for the landing and login pages.
 */
export async function redirectIfAuthenticated() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role) {
      const roleRoutes: Record<string, string> = {
        "system-admin": "/admin",
        "station-master": "/station-master",
        "control-operator": "/control-operator",
        "maintenance-lead": "/maintenance",
        "safety-officer": "/safety"
      };
      redirect(roleRoutes[profile.role as string] || "/");
    }
  }
}
