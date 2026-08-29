"use server";

import { createClient } from "@/utils/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Role } from "@/lib/types";

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const empId = formData.get("empId") as string;
  const role = formData.get("role") as Role;
  
  console.log(`[AUTH] Login attempt: EmployeeID=${empId}, Email=${email}, Role=${role}`);
  
  const supabase = await createClient();
  
  // Create an admin client to bypass RLS for profile lookup
  const adminClient = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  
  // 2 & 3: Query the existing employee/profile record and verify
  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("id, email, role, status")
    .eq("employee_id", empId)
    .single();
    
  if (profileError || !profile) {
    console.log(`[AUTH] Employee lookup failed for EmployeeID=${empId}`);
    return { error: "Invalid credentials" };
  }
  
  if (profile.email !== email || profile.role !== role) {
    console.log(`[AUTH] Database mismatch. Expected: Email=${profile.email}, Role=${profile.role}`);
    return { error: "Invalid credentials" };
  }
  
  if (profile.status !== 'active') {
    console.log(`[AUTH] Account inactive for EmployeeID=${empId}`);
    return { error: "Account inactive" };
  }
  
  console.log(`[AUTH] Employee lookup succeeded for ID=${profile.id}, Role matched.`);
  
  // 4 & 5: Authenticate using the hidden prototype password
  const PROTOTYPE_PASSWORD = "Prototype123!";
  
  console.log(`[AUTH] Attempting Supabase Auth token exchange for Auth email=${profile.email}`);
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: profile.email,
    password: PROTOTYPE_PASSWORD,
  });

  if (error) {
    console.log(`[AUTH] Supabase Auth error: [${error.status}] ${error.name} - ${error.message}`);
    return { error: "Authentication failed. Please try again." };
  }
  
  console.log(`[AUTH] Supabase Auth succeeded. Session created for Auth user.`);
  
  // 7: Continue through the normal Next.js authenticated routing
  const roleRoutes: Record<string, string> = {
    "system-admin": "/admin",
    "station-master": "/station-master",
    "control-operator": "/control-operator",
    "maintenance-lead": "/maintenance",
    "safety-officer": "/safety"
  };

  const targetRoute = roleRoutes[role];
  revalidatePath("/", "layout");
  redirect(targetRoute || "/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
