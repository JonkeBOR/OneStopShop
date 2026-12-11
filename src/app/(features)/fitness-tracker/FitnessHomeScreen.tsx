import { AccountPanel } from '@/app/(features)/fitness-tracker/_components/AccountPanel';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import { WeighInRow } from '@/app/(features)/fitness-tracker/_components/WeighInRow';
import type { TrainingOverview } from '@/domain/types';
import type { AccountIdentity } from '@/lib/account-identity';
import { fitnessStrings } from '@/lib/strings/fitness';
import { ActiveProgramCard } from './ActiveProgramCard';

type FitnessHomeScreenProps = {
  isWeighInAvailable: boolean;
  lastEntryKg: number | null;
  overview: TrainingOverview | null;
  account: AccountIdentity;
};

export function FitnessHomeScreen({
  isWeighInAvailable,
  lastEntryKg,
  overview,
  account,
}: FitnessHomeScreenProps) {
  return (
    <Screen
      title={fitnessStrings.home.title}
      back={null}
      action={<AccountPanel initials={account.initials} displayName={account.displayName} />}
    >
      <WeighInRow isAvailable={isWeighInAvailable} lastEntryKg={lastEntryKg} />
      <ActiveProgramCard overview={overview} />
    </Screen>
  );
}
