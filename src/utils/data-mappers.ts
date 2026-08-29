export function mapFleetData(live: any[], fitness: any[], jobs: any[], ai: any[], schedule: any[]) {
  const allTrainIds = new Set<string>();
  live?.forEach(r => allTrainIds.add(r.train_id));
  fitness?.forEach(r => allTrainIds.add(r.train_id));
  jobs?.forEach(r => allTrainIds.add(r.train_id));
  ai?.forEach(r => allTrainIds.add(r.train_id));

  return Array.from(allTrainIds).map(train_id => {
    const l = live?.find(x => x.train_id === train_id) || {};
    const f = fitness?.find(x => x.train_id === train_id) || {};
    const a = ai?.find(x => x.train_id === train_id) || {};
    
    const trainJobs = jobs?.filter(x => x.train_id === train_id && x.status !== 'closed') || [];
    const critical_jobs = trainJobs.filter(x => x.priority === 'high' || x.priority === 'critical').length;
    const total_jobs = trainJobs.length;

    const sch = schedule?.find(x => x.train_id === train_id);
    let status = 'DEFECTIVE';
    if (a.recommendation === 'SERVICE') status = 'SERVICE';
    else if (a.recommendation === 'STANDBY') status = 'STANDBY';
    else if (a.recommendation === 'MAINTENANCE') status = 'MAINTENANCE';
    if (sch) status = sch.final_decision; 

    return {
      train_id,
      name: l.route ? `Train on ${l.route}` : `Train ${train_id}`,
      status,
      fitness_status: f.overall_status || 'unknown',
      critical_jobs,
      total_jobs,
      cleaning_due: 'N/A', 
      readiness_score: a.readiness_score || 0,
      recommendation: a.recommendation || 'UNKNOWN',
      reasons: a.reasons || []
    };
  });
}
