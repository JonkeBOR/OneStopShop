import { redirect } from 'next/navigation';
import { requireFitnessContext } from '@/application/fitness-tracker/page-context';
import { getTrainingOverview } from '@/application/fitness-tracker/training';
import { ActiveProgramScreen } from './ActiveProgramScreen';

export default async function ActiveProgramPage() {
  const { db, profileId } = await requireFitnessContext('/fitness-tracker/active');
  const overview = await getTrainingOverview(db, profileId);
  if (overview === null) {
    redirect('/fitness-tracker');
  }
  return <ActiveProgramScreen overview={overview} />;
}
