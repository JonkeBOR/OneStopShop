import type { ReactNode } from 'react';
import { FitnessTabBar } from '@/app/(features)/fitness-tracker/_components/FitnessTabBar';
import { TimeZoneCookie } from '@/app/(features)/fitness-tracker/_components/TimeZoneCookie';

type FitnessTrackerLayoutProps = { children: ReactNode };

export default function FitnessTrackerLayout({ children }: FitnessTrackerLayoutProps) {
  return (
    <>
      <TimeZoneCookie />
      {children}
      <FitnessTabBar />
    </>
  );
}
