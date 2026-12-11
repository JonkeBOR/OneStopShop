import Link from 'next/link';
import { AccountPanel } from '@/app/(features)/fitness-tracker/_components/AccountPanel';
import { ChartFilters } from '@/app/(features)/fitness-tracker/_components/ChartFilters';
import { ProgressLineChart } from '@/app/(features)/fitness-tracker/_components/ProgressLineChart';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import { WeighInRow } from '@/app/(features)/fitness-tracker/_components/WeighInRow';
import { chartRanges, type BodyweightChart } from '@/domain/progress-chart';
import type { TrainingOverview } from '@/domain/types';
import type { AccountIdentity } from '@/lib/account-identity';
import { fitnessStrings } from '@/lib/strings/fitness';
import styles from './FitnessHomeScreen.module.css';

type FitnessHomeScreenProps = {
  isWeighInAvailable: boolean;
  lastEntryKg: number | null;
  overview: TrainingOverview | null;
  bodyweight: BodyweightChart;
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

function BodyweightSection({ bodyweight }: { bodyweight: BodyweightChart }) {
  const rangeFilter = {
    label: fitnessStrings.progress.rangeLabel,
    value: bodyweight.range,
    options: chartRanges.map((range) => ({
      value: range,
      text: fitnessStrings.progress.ranges[range],
      href: `/fitness-tracker?range=${range}`,
    })),
  };
  return (
    <section className={styles.bodyweight}>
      <h2 className={styles.sectionHeading}>{fitnessStrings.progress.bodyweight.heading}</h2>
      <ChartFilters filters={[rangeFilter]} />
      {bodyweight.points.length === 0 ? (
        <p className={styles.emptyText}>{fitnessStrings.progress.bodyweight.empty}</p>
      ) : (
        <ProgressLineChart
          label={fitnessStrings.progress.bodyweight.chartLabel}
          points={bodyweight.points}
          domain={bodyweight.domain}
        />
      )}
    </section>
  );
}

export function FitnessHomeScreen({
  isWeighInAvailable,
  lastEntryKg,
  overview,
  bodyweight,
  account,
}: FitnessHomeScreenProps) {
  return (
    <Screen
      title={fitnessStrings.home.title}
      back={null}
      action={<AccountPanel initials={account.initials} displayName={account.displayName} />}
    >
      <WeighInRow isAvailable={isWeighInAvailable} lastEntryKg={lastEntryKg} />
      <BodyweightSection bodyweight={bodyweight} />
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
      <nav className={styles.links}>
        <Link className={styles.link} href="/fitness-tracker/programs">
          {fitnessStrings.home.programsLink}
        </Link>
        <Link className={styles.link} href="/fitness-tracker/exercises">
          {fitnessStrings.home.exercisesLink}
        </Link>
      </nav>
    </Screen>
  );
}
