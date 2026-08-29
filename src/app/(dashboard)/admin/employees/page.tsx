// Auto-generated route
import { EmployeeManagementPage } from "@/components/features/AdminFeatures";
import { getProfiles } from "@/utils/data";

export default async function Page() {
  const profiles = await getProfiles();
  return <EmployeeManagementPage data={{ employees: profiles }} />;
}
