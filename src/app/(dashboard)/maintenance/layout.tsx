import { requireRole } from "@/lib/auth";

export default async function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["maintenance-lead"]);
  return <>{children}</>;
}
