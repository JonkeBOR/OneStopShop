'use client';

import { Dumbbell, House, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { startTransition, useOptimistic, useRef, useState } from 'react';
import { fitnessStrings } from '@/lib/strings/fitness';
import styles from './FitnessTabBar.module.css';
import { readStringField } from './read-id';

type Tab = 'home' | 'profile' | 'workout';

const homeHref = '/fitness-tracker';
const profileHref = '/fitness-tracker/profile';
const blockHref = '/fitness-tracker/active/block';
const profileSections = [profileHref, '/fitness-tracker/programs', '/fitness-tracker/exercises'];

function currentTab(pathname: string): Tab {
  if (pathname.startsWith('/fitness-tracker/active/sessions/')) {
    return 'workout';
  }
  if (
    profileSections.some((section) => pathname === section || pathname.startsWith(`${section}/`))
  ) {
    return 'profile';
  }
  return 'home';
}

export function FitnessTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpening, setIsOpening] = useState(false);
  const current = currentTab(pathname);
  const [selected, setSelected] = useOptimistic(current);
  const highlighted = isOpening ? 'workout' : selected;
  const latestTap = useRef(0);

  function goTo(tab: Tab, href: string) {
    latestTap.current += 1;
    setIsOpening(false);
    startTransition(() => {
      setSelected(tab);
      router.push(href);
    });
  }

  async function upcomingSessionHref(): Promise<string> {
    try {
      const response = await fetch('/api/fitness/active-program/session', { method: 'POST' });
      const body: unknown = await response.json().catch(() => null);
      const sessionId = response.ok ? readStringField(body, 'sessionId') : null;
      return sessionId === null ? blockHref : `/fitness-tracker/active/sessions/${sessionId}`;
    } catch {
      return blockHref;
    }
  }

  async function openUpcomingSession() {
    latestTap.current += 1;
    const tap = latestTap.current;
    setIsOpening(true);
    const href = await upcomingSessionHref();
    if (tap === latestTap.current) {
      goTo(href === blockHref ? 'home' : 'workout', href);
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
      <span className={styles.highlight} data-tab={highlighted} aria-hidden="true" />
      <Link
        className={styles.tab}
        href={homeHref}
        aria-current={current === 'home' ? 'page' : undefined}
        onClick={(event) => {
          event.preventDefault();
          goTo('home', homeHref);
        }}
      >
        <House className={styles.icon} aria-hidden="true" />
        <span className={styles.label}>{fitnessStrings.tabBar.home}</span>
      </Link>
      <Link
        className={styles.tab}
        href={profileHref}
        aria-current={current === 'profile' ? 'page' : undefined}
        onClick={(event) => {
          event.preventDefault();
          goTo('profile', profileHref);
        }}
      >
        <User className={styles.icon} aria-hidden="true" />
        <span className={styles.label}>{fitnessStrings.tabBar.profile}</span>
      </Link>
      <button
        type="button"
        className={styles.tab}
        aria-current={current === 'workout' ? 'page' : undefined}
        disabled={isOpening}
        onClick={() => void openUpcomingSession()}
      >
        <Dumbbell className={styles.icon} aria-hidden="true" />
        <span className={styles.label}>{fitnessStrings.tabBar.workout}</span>
      </button>
    </nav>
  );
}
