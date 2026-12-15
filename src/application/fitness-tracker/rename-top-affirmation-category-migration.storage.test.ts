import { readFile, readdir } from 'node:fs/promises';
import { asc, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/infrastructure/db/client';
import { affirmations } from '@/infrastructure/db/schema';
import { openEmptyTestDatabase } from '@/infrastructure/db/storage-test-database';

const statementBreakpoint = '--> statement-breakpoint';
const renameMigration = '0017_rename_top_affirmation_category.sql';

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

async function seedAffirmations(db: Database): Promise<void> {
  await db.run(
    sql.raw(
      `INSERT INTO affirmations (id, category, position, text, generated_at) VALUES
        ('a', 'fully-completed-with-improvements-on-every-exercise', 0, 'Top zero', 5),
        ('b', 'fully-completed-with-improvements-on-every-exercise', 1, 'Top one', 5),
        ('c', 'fully-completed-with-improvements', 0, 'Improved zero', 5)`,
    ),
  );
}

describe('rename top affirmation category migration', () => {
  let db: Database;
  let dispose: () => Promise<void>;

  beforeAll(async () => {
    ({ db, dispose } = await openEmptyTestDatabase('migration-rename-top-affirmation-category'));
    for (const fileName of await migrationsBefore(renameMigration)) {
      await runMigrationFile(db, fileName);
    }
    await seedAffirmations(db);
    await runMigrationFile(db, renameMigration);
  }, 120000);

  afterAll(async () => {
    await dispose();
  });

  it('moves the top category lines to the new id and keeps every other line', async () => {
    const rows = await db
      .select({
        id: affirmations.id,
        category: affirmations.category,
        position: affirmations.position,
        text: affirmations.text,
        generatedAt: affirmations.generatedAt,
      })
      .from(affirmations)
      .orderBy(asc(affirmations.id));

    expect(rows).toEqual([
      {
        id: 'a',
        category: 'fully-completed-with-improvements-on-several-exercises',
        position: 0,
        text: 'Top zero',
        generatedAt: new Date(5),
      },
      {
        id: 'b',
        category: 'fully-completed-with-improvements-on-several-exercises',
        position: 1,
        text: 'Top one',
        generatedAt: new Date(5),
      },
      {
        id: 'c',
        category: 'fully-completed-with-improvements',
        position: 0,
        text: 'Improved zero',
        generatedAt: new Date(5),
      },
    ]);
  });
});
