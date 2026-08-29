import { createClient } from "@/utils/supabase/server";
import { SafetyOfficerHome } from "@/components/features/safety/SafetyOfficerHome";

export default async function SafetyOfficerPage() {
  const supabase = await createClient();

  const { data: fitness } = await supabase.from('fitness_certificates').select('*');

  return (
    <SafetyOfficerHome fitness={fitness || []} />
  );
}
