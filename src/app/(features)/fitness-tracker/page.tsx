import { getWeighInStatus, listBodyweight } from '@/application/fitness-tracker/bodyweight';
import { requireSession } from '@/application/auth/session-cookie';
import { requireFitnessContext } from '@/application/fitness-tracker/page-context';
import { readTimeZone } from '@/application/fitness-tracker/time-zone';
import { getTrainingOverview } from '@/application/fitness-tracker/training';
import { accountIdentity } from '@/lib/account-identity';
import { FitnessHomeScreen } from './FitnessHomeScreen';

export default async function FitnessTrackerPage() {
  const { db, profileId, now } = await requireFitnessContext('/fitness-tracker');
  const session = await requireSession('/fitness-tracker');
  const timeZone = await readTimeZone();
  const [status, entries, overview] = await Promise.all([
    getWeighInStatus(db, profileId, now, timeZone),
    listBodyweight(db, profileId),
    getTrainingOverview(db, profileId),
  ]);
  return (
    <FitnessHomeScreen
      isWeighInAvailable={status.ok && status.value.isAvailable}
      lastEntryKg={entries[entries.length - 1]?.weightKg ?? null}
      overview={overview}
      account={accountIdentity(session)}
    />
  );
}
