import { readFile, readdir } from 'node:fs/promises';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/infrastructure/db/client';
import { openEmptyTestDatabase } from '@/infrastructure/db/storage-test-database';
import { messagesOf, rejectionOf } from './storage-test-support';

const statementBreakpoint = '--> statement-breakpoint';
const backfillMigration = '0019_last_reps_backfill.sql';

async function runMigrationFile(db: Database, fileName: string): Promise<void> {
  const text = await readFile(`src/infrastructure/db/migrations/${fileName}`, 'utf-8');
  for (const statement of text.split(statementBreakpoint)) {
    if (statement.trim().length > 0) {
      await db.run(sql.raw(statement));
    }
  }
}

async function migrationsBefore(fileName: string): Promise<string[]> {
  const files = await readdir('src/infrastructure/db/migrations');
  return files.filter((file) => file.endsWith('.sql') && file < fileName).toSorted();
}

function logInsert(
  id: string,
  exerciseId: string,
  performedAt: number,
  setNumber: number,
  reps: number,
  weightGrams: number,
  slotId: string,
  blockId: string,
  variantId: string,
): string {
  return `('${id}', 'pr', '${exerciseId}', ${performedAt}, ${setNumber}, ${reps}, ${weightGrams}, 'prog', 'cy', '${blockId}', 'wo', '${slotId}', 'ses', 1, 1, '${variantId}')`;
}

async function seedHistory(db: Database): Promise<void> {
  const logs = [
    logInsert('per-8', 'per', 11, 1, 8, 60000, 'per-slot', 'b1', 'per-a'),
    logInsert('per-5', 'per', 12, 1, 5, 60000, 'per-slot', 'b1', 'per-a'),
    logInsert('per-other-weight', 'per', 13, 1, 9, 62500, 'per-slot', 'b1', 'per-a'),
    logInsert('per-other-variant', 'per', 14, 1, 12, 60000, 'per-slot', 'b1', 'per-b'),
    logInsert('np-9', 'np', 15, 1, 9, 40000, 'np-slot', 'b1', 'np-a'),
    logInsert('none-10', 'none', 16, 1, 10, 30000, 'none-slot', 'b1', 'none-a'),
  ];
  const statements = [
    `INSERT INTO profiles (id, account_subject, active_program_id, created_at) VALUES ('pr', 'last-reps-migration-test', NULL, 1)`,
    `INSERT INTO programs (id, profile_id, name, created_at, deleted_at) VALUES ('prog', 'pr', 'Program', 1, NULL)`,
    `INSERT INTO training_blocks (id, program_id, position, label) VALUES ('b1', 'prog', 1, NULL), ('b2', 'prog', 2, NULL)`,
    `INSERT INTO workouts (id, program_id, position, name) VALUES ('wo', 'prog', 1, 'Workout')`,
    `INSERT INTO cycles (id, program_id, current_block_id, pass) VALUES ('cy', 'prog', 'b1', 1)`,
    `INSERT INTO workout_sessions (id, profile_id, program_id, cycle_id, pass, training_block_id, workout_id, status, started_at, finished_at) VALUES ('ses', 'pr', 'prog', 'cy', 1, 'b1', 'wo', 'finished', 10, 20)`,
    `INSERT INTO exercises (id, profile_id, name, name_key, archived_at, created_at) VALUES
      ('per', 'pr', 'Per', 'per', NULL, 1),
      ('np', 'pr', 'Np', 'np', NULL, 1),
      ('none', 'pr', 'None', 'none', NULL, 1)`,
    `INSERT INTO exercise_variants (id, exercise_id, name, name_key, created_at, removed_at) VALUES
      ('per-a', 'per', 'A', 'a', 1, NULL),
      ('per-b', 'per', 'B', 'b', 2, NULL),
      ('np-a', 'np', 'A', 'a', 1, NULL),
      ('none-a', 'none', 'A', 'a', 1, NULL)`,
    `INSERT INTO exercise_slots (id, workout_id, position, exercise_id, is_optional, is_periodized) VALUES
      ('per-slot', 'wo', 1, 'per', 0, 1),
      ('np-slot', 'wo', 2, 'np', 0, 0),
      ('none-slot', 'wo', 3, 'none', 0, 0)`,
    `INSERT INTO planned_sets (id, exercise_slot_id, training_block_id, set_number, target_reps, last_weight_grams, variant_id) VALUES
      ('per-b1', 'per-slot', 'b1', 1, 10, 60000, 'per-a'),
      ('per-b2', 'per-slot', 'b2', 1, 10, 60000, 'per-a'),
      ('np-b1', 'np-slot', 'b1', 1, 10, 40000, 'np-a'),
      ('np-b2', 'np-slot', 'b2', 1, 10, 40000, 'np-a'),
      ('none-b1', 'none-slot', 'b1', 1, 10, NULL, 'none-a')`,
    `INSERT INTO planned_set_variant_weights (planned_set_id, variant_id, last_weight_grams) VALUES ('per-b1', 'per-b', 60000)`,
    `INSERT INTO set_logs (id, profile_id, exercise_id, performed_at, set_number, reps, weight_grams, program_id, cycle_id, training_block_id, workout_id, exercise_slot_id, workout_session_id, cycle_number, block_number, variant_id) VALUES ${logs.join(',\n')}`,
  ];
  for (const statement of statements) {
    await db.run(sql.raw(statement));
  }
}

describe('last reps backfill migration', () => {
  let db: Database;
  let dispose: () => Promise<void>;

  async function lastRepsOf(plannedSetId: string): Promise<number | null> {
    const [row] = await db.all<{ last_reps: number | null }>(
      sql`SELECT last_reps FROM planned_sets WHERE id = ${plannedSetId}`,
    );
    return row?.last_reps ?? null;
  }

  beforeAll(async () => {
    ({ db, dispose } = await openEmptyTestDatabase('migration-last-reps'));
    for (const fileName of await migrationsBefore(backfillMigration)) {
      await runMigrationFile(db, fileName);
    }
    await seedHistory(db);
    await runMigrationFile(db, backfillMigration);
  }, 120000);

  afterAll(async () => {
    await dispose();
  });

  it('sets last reps from the latest log at the last weight, below the threshold too', async () => {
    expect(await lastRepsOf('per-b1')).toBe(5);
  });

  it('ignores logs at another weight, of another variant, or of another block of a periodized slot', async () => {
    expect(await lastRepsOf('per-b2')).toBeNull();
  });

  it('reads logs from any block for a non-periodized slot', async () => {
    expect(await lastRepsOf('np-b1')).toBe(9);
    expect(await lastRepsOf('np-b2')).toBe(9);
  });

  it('leaves last reps empty without a last weight', async () => {
    expect(await lastRepsOf('none-b1')).toBeNull();
  });

  it('fills parked variant weights from that variant’s logs', async () => {
    const rows = await db.all<{ last_reps: number | null }>(
      sql`SELECT last_reps FROM planned_set_variant_weights WHERE planned_set_id = 'per-b1'`,
    );
    expect(rows).toEqual([{ last_reps: 12 }]);
  });

  it('refuses to change a set log’s snapshot', async () => {
    const error = await rejectionOf(() =>
      db.run(sql`UPDATE set_logs SET previous_last_reps = 3 WHERE id = 'per-5'`),
    );
    expect(messagesOf(error)).toContain('set_logs are immutable');
  });

  it('still lets reps and weight be corrected while the session is in progress', async () => {
    await db.run(sql`UPDATE workout_sessions SET status = 'in_progress' WHERE id = 'ses'`);
    await db.run(sql`UPDATE set_logs SET reps = 6 WHERE id = 'per-5'`);
    const [row] = await db.all<{ reps: number }>(sql`SELECT reps FROM set_logs WHERE id = 'per-5'`);
    expect(row?.reps).toBe(6);
  });
});
