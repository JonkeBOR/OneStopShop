import { bodyweightChart, localDay, parseChartRange } from '@/domain/progress-chart';
import { listBodyweight } from '@/application/fitness-tracker/bodyweight';
import { requireFitnessContext } from '@/application/fitness-tracker/page-context';
import { readTimeZone } from '@/application/fitness-tracker/time-zone';
import { ProfileScreen } from './ProfileScreen';

type ProfilePageProps = { searchParams: Promise<{ range?: string }> };

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const { range } = await searchParams;
  const { db, profileId, now } = await requireFitnessContext('/fitness-tracker/profile');
  const timeZone = await readTimeZone();
  const entries = await listBodyweight(db, profileId);
  return (
    <ProfileScreen
      bodyweight={bodyweightChart(entries, localDay(now, timeZone), parseChartRange(range))}
    />
  );
}
