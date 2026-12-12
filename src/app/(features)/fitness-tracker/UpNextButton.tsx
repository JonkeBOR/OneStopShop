'use client';

import { ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { fitnessStrings } from '@/lib/strings/fitness';
import { fetchUpcomingSessionHref } from './_components/upcoming-session';
import styles from './UpNextButton.module.css';

type UpNextButtonProps = { workoutName: string };

export function UpNextButton({ workoutName }: UpNextButtonProps) {
  const router = useRouter();
  const [isOpening, setIsOpening] = useState(false);

  async function openSession() {
    setIsOpening(true);
    router.push(await fetchUpcomingSessionHref());
  }

  return (
    <button
      type="button"
      className={styles.button}
      disabled={isOpening}
      onClick={() => void openSession()}
    >
      <span className={styles.text}>
        <span className={styles.label}>{fitnessStrings.block.suggested}</span>
        <span className={styles.name}>{workoutName}</span>
      </span>
      <ChevronRight className={styles.chevron} aria-hidden="true" />
    </button>
  );
}
