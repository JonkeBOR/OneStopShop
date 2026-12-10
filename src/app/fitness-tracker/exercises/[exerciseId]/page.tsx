import { notFound } from 'next/navigation';
import {
  exerciseChart,
  localDay,
  parseChartRange,
  parseExerciseMetric,
} from '@/domain/progress-chart';
import { listBodyParts } from '@/application/fitness-tracker/body-parts';
import { getExerciseUsage } from '@/application/fitness-tracker/exercises';
import { getExerciseHistory } from '@/application/fitness-tracker/history';
import { requireFitnessContext } from '@/application/fitness-tracker/page-context';
import { listAllVariants, listProgramSessions } from '@/application/fitness-tracker/progress';
import { readTimeZone } from '@/application/fitness-tracker/time-zone';
import { ExerciseEditScreen } from './ExerciseEditScreen';

type ExerciseEditPageProps = {
  params: Promise<{ exerciseId: string }>;
  searchParams: Promise<{ metric?: string; range?: string; variant?: string }>;
};

export default async function ExerciseEditPage({ params, searchParams }: ExerciseEditPageProps) {
  const { exerciseId } = await params;
  const { metric, range, variant } = await searchParams;
  const { db, profileId, now } = await requireFitnessContext(
    `/fitness-tracker/exercises/${exerciseId}`,
  );
  const timeZone = await readTimeZone();
  const [usage, bodyParts, history, variants, sessions] = await Promise.all([
    getExerciseUsage(db, profileId, exerciseId),
    listBodyParts(db),
    getExerciseHistory(db, profileId, exerciseId),
    listAllVariants(db, profileId, exerciseId),
    listProgramSessions(db, profileId),
  ]);
  if (!usage.ok) {
    notFound();
  }
  return (
    <ExerciseEditScreen
      usage={usage.value}
      bodyParts={bodyParts}
      chart={exerciseChart({
        metric: parseExerciseMetric(metric),
        setLogs: history.ok ? history.value.setLogs : [],
        variants,
        sessions,
        today: localDay(now, timeZone),
        timeZone,
        range: parseChartRange(range),
        requestedVariant: variant,
      })}
    />
  );
}
