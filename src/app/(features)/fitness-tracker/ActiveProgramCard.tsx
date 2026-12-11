import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { TrainingOverview } from '@/domain/types';
import { fitnessStrings } from '@/lib/strings/fitness';
import styles from './ActiveProgramCard.module.css';

type ActiveProgramCardProps = { overview: TrainingOverview | null };

function ActiveCard({ overview }: { overview: TrainingOverview }) {
  const { program, currentBlock, blocks, workouts, workoutCount, suggestedWorkoutId } = overview;
  const finished = blocks.find((block) => block.id === currentBlock.id)?.finishedCount ?? 0;
  const upNext = workouts.find((workout) => workout.id === suggestedWorkoutId)?.name ?? null;
  const block = fitnessStrings.home.programBlock(
    currentBlock.number,
    blocks.length,
    currentBlock.label,
  );
  return (
    <Link
      className={styles.card}
      href="/fitness-tracker/active"
      aria-label={fitnessStrings.home.programCardLabel(program.name, block)}
    >
      <span className={styles.header}>
        <span className={styles.heading}>
          <span className={styles.eyebrow}>{fitnessStrings.home.activeProgram}</span>
          <span className={styles.programName}>{program.name}</span>
          <span className={styles.block}>{block}</span>
        </span>
        <ChevronRight className={styles.chevron} aria-hidden="true" />
      </span>
      <span className={styles.progress}>
        <span className={styles.progressRow}>
          <span>{fitnessStrings.home.blockProgress}</span>
          <span className={styles.count}>
            {fitnessStrings.activeProgram.progress(finished, workoutCount)}
          </span>
        </span>
        <progress
          className={styles.bar}
          max={workoutCount}
          value={finished}
          aria-label={fitnessStrings.home.blockProgress}
          aria-valuetext={fitnessStrings.home.blockProgressValue(finished, workoutCount)}
        />
      </span>
      {upNext === null ? null : (
        <span className={styles.upNext}>
          <span className={styles.upNextLabel}>{fitnessStrings.block.suggested}</span>
          <span className={styles.upNextName}>{upNext}</span>
        </span>
      )}
    </Link>
  );
}

function EmptyCard() {
  return (
    <section className={styles.empty}>
      <p className={styles.eyebrow}>{fitnessStrings.home.activeProgram}</p>
      <p className={styles.emptyTitle}>{fitnessStrings.home.noActiveProgram}</p>
      <Link className={styles.emptyLink} href="/fitness-tracker/programs">
        {fitnessStrings.home.chooseProgram}
      </Link>
    </section>
  );
}

export function ActiveProgramCard({ overview }: ActiveProgramCardProps) {
  return overview === null ? <EmptyCard /> : <ActiveCard overview={overview} />;
}
