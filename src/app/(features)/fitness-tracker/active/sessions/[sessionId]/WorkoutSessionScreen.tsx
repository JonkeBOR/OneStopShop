'use client';

import { FinishWorkoutButton } from '@/app/(features)/fitness-tracker/_components/FinishWorkoutButton';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import { SessionBody } from '@/app/(features)/fitness-tracker/_components/SessionBody';
import { hasUnsavedCorrections } from '@/app/(features)/fitness-tracker/_components/set-values';
import { useSetDrafts } from '@/app/(features)/fitness-tracker/_components/useSetDrafts';
import { useSetLogging } from '@/app/(features)/fitness-tracker/_components/useSetLogging';
import type { SessionView } from '@/domain/types';
import { fitnessStrings } from '@/lib/strings/fitness';

type WorkoutSessionScreenProps = { session: SessionView };

export function WorkoutSessionScreen({ session }: WorkoutSessionScreenProps) {
  const logging = useSetLogging();
  const { drafts } = useSetDrafts(session.id);
  const hasLoggedSets =
    Object.keys(logging.optimistic).length > 0 ||
    session.slots.some((slot) => slot.loggedSets.length > 0);

  return (
    <Screen
      title={fitnessStrings.session.heading(session.workout.name, session.block)}
      back={{ href: '/fitness-tracker/active/block', label: fitnessStrings.navigation.toBlock }}
      action={
        <FinishWorkoutButton
          sessionId={session.id}
          hasLoggedSets={hasLoggedSets}
          hasUnsavedCorrections={hasUnsavedCorrections(session, logging.optimistic, drafts)}
          waiting={logging.inFlight}
        />
      }
    >
      <SessionBody session={session} logging={logging} />
    </Screen>
  );
}
