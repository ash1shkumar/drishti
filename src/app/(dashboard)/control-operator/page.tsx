import { createClient } from "@/utils/supabase/server";
import { ControlOperatorHome } from "@/components/features/control-operator/ControlOperatorHome";

export default async function ControlOperatorPage() {
  const supabase = await createClient();
  const [{ data: movements }, { data: fitness }] = await Promise.all([
    supabase.from('live_train_movement').select('*'),
    supabase.from('fitness_certificates').select('*')
  ]);

  return (
    <ControlOperatorHome movements={movements || []} fitness={fitness || []} />
  );
}
