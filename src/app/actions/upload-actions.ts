'use server';

import { createClient } from '@/utils/supabase/server';
import { validateDataset } from '@/lib/validators';
import { revalidatePath } from 'next/cache';
import { DATASET_CONFIG } from '@/lib/dataset-config';

export async function processUpload(datasetId: string, data: any[]) {
  const supabase = await createClient();
  
  // 1. Authenticate user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // 2. Fetch User Role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  const userRole = profile?.role;
  if (!userRole) {
    return { success: false, error: 'User profile not found' };
  }

  // 3. Check Permissions against central config
  const config = DATASET_CONFIG[datasetId];
  if (!config) {
    return { success: false, error: `Invalid dataset configuration: ${datasetId}` };
  }

  // Allow system-admin as a universal fallback, or match the exact ownerRole
  if (userRole !== 'system-admin' && userRole !== config.ownerRole) {
    return { success: false, error: `Role '${userRole}' is not authorized to upload ${config.name}` };
  }

  // 4. Server-Side Validation
  const validation = validateDataset(datasetId, data);
  if (!validation.valid) {
    return { success: false, error: 'Data failed server validation:\n' + validation.errors.join('\n') };
  }

  // 5. Upsert Data to specific table
  const primaryKey = Array.isArray(config.primaryKey) ? config.primaryKey.join(',') : config.primaryKey;
  
  const { error: upsertError } = await supabase
    .from(config.table)
    .upsert(validation.data, { onConflict: primaryKey });

  if (upsertError) {
    console.error(`Error upserting to ${config.table}:`, upsertError);
    
    // 6. Robust Error Translation
    let friendlyError = upsertError.message;
    if (upsertError.code === '23502') {
      friendlyError = `A required database field is missing. Please ensure all required columns are provided.`;
    } else if (upsertError.code === '23503') {
      friendlyError = `A referenced ID (like Train ID or Station ID) does not exist in the master records.`;
    } else if (upsertError.code === '23505') {
      friendlyError = `A record with this unique identifier already exists.`;
    } else if (upsertError.code === '22007' || upsertError.code === '22008') {
      friendlyError = `Invalid date format provided in the file.`;
    } else if (upsertError.code === '22P02') {
      friendlyError = `Invalid data type (e.g. text where a number was expected).`;
    }
    
    return { success: false, error: 'Upload failed: ' + friendlyError };
  }

  // 7. Recalculate AI Recommendations
  // Any dataset affecting induction needs to trigger the AI update
  const aiImpactfulDatasets = [
    'fitness_certificates',
    'job_cards',
    'branding',
    'mileage',
    'stabling',
    'final_schedule'
  ];

  if (aiImpactfulDatasets.includes(datasetId)) {
    const { error: rpcError } = await supabase.rpc('generate_ai_induction_recommendations');
    if (rpcError) {
      console.error('Error recalculating AI recommendations:', rpcError);
    }
  }

  // 7. Revalidate UI paths so the dashboard immediately reflects the new data
  revalidatePath('/', 'layout');

  return { success: true, count: validation.data.length };
}

