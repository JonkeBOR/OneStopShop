import 'server-only';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { createDatabase, type Database } from '@/infrastructure/db/client';

export { createDatabase, type Database };

export function getDatabase(): Database {
  return createDatabase(getCloudflareContext().env.DB);
}
