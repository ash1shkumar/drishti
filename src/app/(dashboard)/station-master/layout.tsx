import { requireRole } from "@/lib/auth";

export default async function StationMasterLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["station-master"]);
  return <>{children}</>;
}
