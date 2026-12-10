'use client';

import { useRouter } from 'next/navigation';
import { Screen } from '@/app/(features)/fitness-tracker/_components/Screen';
import { useSetDrafts } from '@/app/(features)/fitness-tracker/_components/useSetDrafts';
import { VariantPicker } from '@/app/(features)/fitness-tracker/_components/VariantPicker';
import type { SessionSlotSettings } from '@/domain/types';
import { fitnessStrings } from '@/lib/strings/fitness';
import styles from './SlotSectionEdit.module.css';

type SlotSectionEditProps = { slotId: string; settings: SessionSlotSettings };

const variantHeadingId = 'slot-section-edit-variant-heading';

export function SlotSectionEdit({ slotId, settings }: SlotSectionEditProps) {
  const router = useRouter();
  const { clearWeightDrafts } = useSetDrafts(settings.sessionId);
  const sessionUrl = `/fitness-tracker/active/sessions/${settings.sessionId}`;

  return (
    <Screen
      title={settings.exercise.name}
      back={{ href: sessionUrl, label: fitnessStrings.navigation.toSession }}
    >
      <section className={styles.section} aria-labelledby={variantHeadingId}>
        <h2 id={variantHeadingId} className={styles.heading}>
          {fitnessStrings.slotSectionEdit.variantHeading}
        </h2>
        <VariantPicker
          key={settings.selectedVariantId ?? ''}
          sessionId={settings.sessionId}
          slotId={slotId}
          exerciseName={settings.exercise.name}
          variants={settings.variants}
          selectedVariantId={settings.selectedVariantId}
          locked={settings.isLocked}
          onSwitchStart={() => clearWeightDrafts(settings.plannedSetIds)}
          onSwitched={() => router.push(sessionUrl)}
        />
      </section>
    </Screen>
  );
}
