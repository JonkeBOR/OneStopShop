import Link from 'next/link';
import { AccountPanel } from '@/app/(features)/fitness-tracker/_components/AccountPanel';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import { WeighInRow } from '@/app/(features)/fitness-tracker/_components/WeighInRow';
import type { TrainingOverview } from '@/domain/types';
import type { AccountIdentity } from '@/lib/account-identity';
import { fitnessStrings } from '@/lib/strings/fitness';
import styles from './FitnessHomeScreen.module.css';

type FitnessHomeScreenProps = {
  isWeighInAvailable: boolean;
  lastEntryKg: number | null;
  overview: TrainingOverview | null;
  account: AccountIdentity;
};

function suggestedWorkoutName(overview: TrainingOverview): string | null {
  return (
    overview.workouts.find((workout) => workout.id === overview.suggestedWorkoutId)?.name ?? null
  );
}

function ActiveProgramCard({ overview }: { overview: TrainingOverview }) {
  const upNext = suggestedWorkoutName(overview);
  return (
    <Link className={styles.card} href="/fitness-tracker/active">
      <span className={styles.programName}>
        {fitnessStrings.home.currentProgram(overview.program.name)}
      </span>
      <span>
        {fitnessStrings.block.title(overview.currentBlock.number, overview.currentBlock.label)}
      </span>
      {upNext === null ? null : (
        <span className={styles.upNext}>{fitnessStrings.block.upNext(upNext)}</span>
      )}
    </Link>
  );
}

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
      {overview === null ? (
        <div className={styles.emptyCard}>
          <p className={styles.emptyTitle}>{fitnessStrings.home.noActiveProgram}</p>
          <Link className={styles.emptyLink} href="/fitness-tracker/programs">
            {fitnessStrings.home.chooseProgram}
          </Link>
        </div>
      ) : (
        <ActiveProgramCard overview={overview} />
      )}
    </Screen>
  );
}
