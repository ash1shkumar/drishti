import { createClient } from "@/utils/supabase/server";
import { MaintenanceLeadHome } from "@/components/features/maintenance/MaintenanceLeadHome";

export default async function MaintenanceLeadPage() {
  const supabase = await createClient();

  const [{ data: jobCards }, { data: stabling }, { data: finalSchedule }, { data: mileage }] = await Promise.all([
    supabase.from('job_cards').select('*'),
    supabase.from('stabling_geometry').select('*'),
    supabase.from('final_schedule').select('*'),
    supabase.from('mileage_component_wear').select('*')
  ]);

  return (
    <MaintenanceLeadHome 
      jobCards={jobCards || []} 
      stabling={stabling || []} 
      finalSchedule={finalSchedule || []}
      mileage={mileage || []}
    />
  );
}
