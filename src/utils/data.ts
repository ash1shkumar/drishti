import { createClient } from "./supabase/server";

export async function getLiveTrainMovement() {
  const supabase = await createClient();
  const { data } = await supabase.from('live_train_movement').select('*');
  return data || [];
}

export async function getFinalSchedule() {
  const supabase = await createClient();
  const { data } = await supabase.from('final_schedule').select('*');
  return data || [];
}

export async function getInductionRecommendations() {
  const supabase = await createClient();
  const { data } = await supabase.from('induction_recommendations').select('*');
  return data || [];
}

export async function getStationOperations() {
  const supabase = await createClient();
  const { data } = await supabase.from('station_operations').select('*');
  return data || [];
}

export async function getStablingGeometry() {
  const supabase = await createClient();
  const { data } = await supabase.from('stabling_geometry').select('*');
  return data || [];
}

export async function getMileageComponentWear() {
  const supabase = await createClient();
  const { data } = await supabase.from('mileage_component_wear').select('*');
  return data || [];
}

export async function getDailyServiceDemand() {
  const supabase = await createClient();
  const { data } = await supabase.from('daily_service_demand').select('*');
  return data || [];
}


export async function getJobCards() {
  const supabase = await createClient();
  const { data } = await supabase.from('job_cards').select('*');
  return data || [];
}

export async function getProfiles() {
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*');
  return data || [];
}

export async function getBrandingContracts() {
  const supabase = await createClient();
  const { data } = await supabase.from('branding_contracts').select('*');
  return data || [];
}

export async function getFitnessCertificates() {
  const supabase = await createClient();
  const { data } = await supabase.from('fitness_certificates').select('*');
  return data || [];
}
