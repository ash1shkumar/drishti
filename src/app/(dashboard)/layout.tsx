import { requireRole } from "@/lib/auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Role } from "@/lib/types";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireRole([
    "system-admin", 
    "station-master", 
    "control-operator", 
    "maintenance-lead", 
    "safety-officer"
  ]);

  return (
    <DashboardLayout role={profile.role as Role} empId={profile.employee_id}>
      {children}
    </DashboardLayout>
  );
}
