import 'server-only';
import type { Database } from '@/infrastructure/db/client';
import { getDatabase } from '@/application/database';
import { requireSession } from '@/application/auth/session-cookie';
import { ensureProfile } from './profile';

export type PageContext = { db: Database; profileId: string; now: Date };

export async function requireFitnessContext(path: string): Promise<PageContext> {
  const session = await requireSession(path);
  const db = getDatabase();
  const now = new Date();
  const profile = await ensureProfile(db, session.sub, now);
  return { db, profileId: profile.id, now };
}
