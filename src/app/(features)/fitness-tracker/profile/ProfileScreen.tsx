import Link from 'next/link';
import { ChartFilters } from '@/app/(features)/fitness-tracker/_components/ChartFilters';
import { ProgressLineChart } from '@/app/(features)/fitness-tracker/_components/ProgressLineChart';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import { chartRanges, type BodyweightChart } from '@/domain/progress-chart';
import { fitnessStrings } from '@/lib/strings/fitness';
import styles from './ProfileScreen.module.css';

type ProfileScreenProps = { bodyweight: BodyweightChart };

function BodyweightSection({ bodyweight }: { bodyweight: BodyweightChart }) {
  const rangeFilter = {
    label: fitnessStrings.progress.rangeLabel,
    value: bodyweight.range,
    options: chartRanges.map((range) => ({
      value: range,
      text: fitnessStrings.progress.ranges[range],
      href: `/fitness-tracker/profile?range=${range}`,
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

export function ProfileScreen({ bodyweight }: ProfileScreenProps) {
  return (
    <Screen title={fitnessStrings.profile.title} back={null}>
      <BodyweightSection bodyweight={bodyweight} />
      <nav className={styles.links}>
        <Link className={styles.link} href="/fitness-tracker/programs">
          {fitnessStrings.profile.programsLink}
        </Link>
        <Link className={styles.link} href="/fitness-tracker/exercises">
          {fitnessStrings.profile.exercisesLink}
        </Link>
      </nav>
    </Screen>
  );
}
