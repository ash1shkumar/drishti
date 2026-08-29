import { StationMasterHome } from "@/components/features/station-master/StationMasterHome";
import { createClient } from "@/utils/supabase/server";

export default async function StationMasterPage() {
  const supabase = await createClient();
  const { data: stations } = await supabase.from('station_operations').select('*');

  return (
    <StationMasterHome 
      stations={stations || []}
    />
  );
}
