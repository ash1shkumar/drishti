import { requireRole } from "@/lib/auth";

export default async function SafetyLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["safety-officer"]);
  return <>{children}</>;
}
