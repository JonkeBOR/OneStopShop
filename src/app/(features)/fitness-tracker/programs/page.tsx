import { requireFitnessContext } from '@/application/fitness-tracker/page-context';
import { listPrograms } from '@/application/fitness-tracker/programs';
import { ProgramsScreen } from './ProgramsScreen';

export default async function ProgramsPage() {
  const { db, profileId } = await requireFitnessContext('/fitness-tracker/programs');
  return <ProgramsScreen programs={await listPrograms(db, profileId)} />;
}
