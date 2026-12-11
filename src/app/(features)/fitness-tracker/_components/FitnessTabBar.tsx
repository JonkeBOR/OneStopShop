'use client';

import { Dumbbell, House, Layers } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { fitnessStrings } from '@/lib/strings/fitness';
import styles from './FitnessTabBar.module.css';
import { readStringField } from './read-id';

type Tab = 'home' | 'block' | 'workout';

const homeHref = '/fitness-tracker';
const blockHref = '/fitness-tracker/active/block';

function currentTab(pathname: string): Tab {
  if (pathname.startsWith('/fitness-tracker/active/sessions/')) {
    return 'workout';
  }
  if (pathname === '/fitness-tracker/active' || pathname === blockHref) {
    return 'block';
  }
  return 'home';
}

export function FitnessTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpening, setIsOpening] = useState(false);
  const current = currentTab(pathname);
  const [selection, setSelection] = useState<{ pathname: string; tab: Tab }>({
    pathname,
    tab: current,
  });
  const selected = selection.pathname === pathname ? selection.tab : current;

  function select(tab: Tab) {
    setSelection({ pathname, tab });
  }

  function fallBackToBlock() {
    select('block');
    router.push(blockHref);
  }

  async function openUpcomingSession() {
    select('workout');
    setIsOpening(true);
    try {
      const response = await fetch('/api/fitness/active-program/session', { method: 'POST' });
      const body: unknown = await response.json().catch(() => null);
      const sessionId = response.ok ? readStringField(body, 'sessionId') : null;
      if (sessionId === null) {
        fallBackToBlock();
      } else {
        router.push(`/fitness-tracker/active/sessions/${sessionId}`);
      }
    } catch {
      fallBackToBlock();
    } finally {
      setIsOpening(false);
    }
  }

  return (
    <nav className={styles.bar} aria-label={fitnessStrings.tabBar.label}>
      <svg className={styles.gradientDefinitions} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient
            id="fitness-tab-metal"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="24"
            y2="24"
          >
            <stop className={styles.metalBase} offset="0%" />
            <stop className={styles.metalShadow} offset="20%" />
            <stop className={styles.metalBase} offset="35%" />
            <stop className={styles.metalShine} offset="47%" />
            <stop className={styles.metalBase} offset="59%" />
            <stop className={styles.metalShadow} offset="80%" />
            <stop className={styles.metalBase} offset="100%" />
          </linearGradient>
        </defs>
      </svg>
      <span className={styles.highlight} data-tab={selected} aria-hidden="true" />
      <Link
        className={styles.tab}
        href={homeHref}
        aria-label={fitnessStrings.tabBar.home}
        aria-current={current === 'home' ? 'page' : undefined}
        onClick={() => select('home')}
      >
        <House className={styles.icon} aria-hidden="true" />
      </Link>
      <Link
        className={styles.tab}
        href={blockHref}
        aria-label={fitnessStrings.tabBar.block}
        aria-current={current === 'block' ? 'page' : undefined}
        onClick={() => select('block')}
      >
        <Layers className={styles.icon} aria-hidden="true" />
      </Link>
      <button
        type="button"
        className={styles.tab}
        aria-label={fitnessStrings.tabBar.workout}
        aria-current={current === 'workout' ? 'page' : undefined}
        disabled={isOpening}
        onClick={() => void openUpcomingSession()}
      >
        <Dumbbell className={styles.icon} aria-hidden="true" />
      </button>
    </nav>
  );
}
