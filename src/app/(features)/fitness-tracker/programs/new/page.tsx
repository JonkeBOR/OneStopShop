import { requireFitnessContext } from '@/application/fitness-tracker/page-context';
import { NewProgramScreen } from './NewProgramScreen';

export default async function NewProgramPage() {
  await requireFitnessContext('/fitness-tracker/programs/new');
  return <NewProgramScreen />;
}
