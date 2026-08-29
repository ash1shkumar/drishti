import { getLiveTrainMovement, getFitnessCertificates, getInductionRecommendations, getJobCards, getFinalSchedule } from "@/utils/data";
import { mapFleetData } from "@/utils/data-mappers";
import { AISchedulingPage } from "@/components/features/SharedFeatures";

export default async function Page() {
  const [live, fitness, ai, jobs, schedule] = await Promise.all([
    getLiveTrainMovement(), getFitnessCertificates(), getInductionRecommendations(), getJobCards(), getFinalSchedule()
  ]);
  const mappedTrainsets = mapFleetData(live, fitness, jobs, ai, schedule);
  return <AISchedulingPage role="station-master" data={{ trains: mappedTrainsets }} />;
}
