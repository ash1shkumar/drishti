import { createClient } from "@/utils/supabase/server";
import { AdminOverviewPage } from "@/components/features/admin/AdminHome";

export default async function AdminPage() {
  const supabase = await createClient();

  const [{ data: profiles }, { data: brandingContracts }] = await Promise.all([
    supabase.from('profiles').select('*'),
    supabase.from('branding_contracts').select('*')
  ]);

  const mappedEmployees = profiles?.map(p => ({
    id: p.employee_id, name: p.name, role: p.role, dept: p.dept, 
    status: p.status, email: p.email, joined: p.joined_date, shift: p.shift
  })) || [];

  return (
    <AdminOverviewPage employees={mappedEmployees} branding={brandingContracts || []} />
  );
}
