// Auto-generated route
import { DefectRegisterPage } from "@/components/features/SharedFeatures";
import { getJobCards } from "@/utils/data";

export default async function Page() {
  const jobs = await getJobCards();
  return <DefectRegisterPage data={{ defects: jobs }} />;
}
