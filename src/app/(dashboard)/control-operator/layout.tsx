import { requireRole } from "@/lib/auth";

export default async function ControlOperatorLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["control-operator"]);
  return <>{children}</>;
}
