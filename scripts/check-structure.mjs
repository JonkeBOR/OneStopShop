import { readdirSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ADR = 'docs/architecture/016-clean-architecture-layers.md';
const asJson = process.argv.includes('--json');

const ALLOWED_LAYERS = new Set(['app', 'worker', 'application', 'domain', 'infrastructure', 'lib']);
const IGNORED_SRC_ENTRIES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);
const SKIPPED_DIRS = new Set(['node_modules', 'out', 'build', 'dist', 'coverage']);
const TOOLING_DIRS = new Set(['scripts', 'e2e']);
const ROOT_TOOLING_FILES = new Set(['next-env.d.ts', 'vitest.setup.ts', 'vitest.storage-setup.ts']);

const TS_FILE = /\.(ts|tsx|mts|cts)$/;
const ROOT_CONFIG_FILE = /\.config\.(ts|mts)$/;

const toPosix = (path) => path.split(sep).join('/');

function findUnknownLayers() {
  return readdirSync(join(ROOT, 'src'), { withFileTypes: true })
    .filter((entry) => !IGNORED_SRC_ENTRIES.has(entry.name))
    .flatMap((entry) => {
      if (!ALLOWED_LAYERS.has(entry.name)) {
        return [
          `src/${entry.name}: not an allowed layer. src/ may only contain ${[...ALLOWED_LAYERS].join(', ')}.`,
        ];
      }
      return entry.isDirectory() ? [] : [`src/${entry.name}: must be a folder.`];
    });
}

function isAllowedOutsideSrc(path) {
  const parts = path.split(sep);
  if (TOOLING_DIRS.has(parts[0])) return true;
  return parts.length === 1 && (ROOT_TOOLING_FILES.has(path) || ROOT_CONFIG_FILE.test(path));
}

function findCodeOutsideSrc(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    const path = relative(ROOT, full);
    if (entry.isDirectory()) {
      const skipped = entry.name.startsWith('.') || SKIPPED_DIRS.has(entry.name) || path === 'src';
      return skipped ? [] : findCodeOutsideSrc(full);
    }
    if (TS_FILE.test(entry.name) && !isAllowedOutsideSrc(path)) {
      return [`${toPosix(path)}: application code must live under src/.`];
    }
    return [];
  });
}

const problems = [...findUnknownLayers(), ...findCodeOutsideSrc(ROOT)];

if (asJson) {
  console.log(JSON.stringify(problems));
  process.exit(problems.length > 0 ? 1 : 0);
}

if (problems.length > 0) {
  console.error('Folder structure check failed:\n');
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error(
    `\nThe layers are fixed. Adding one is an architecture decision: write a new decision record next to ${ADR} and update scripts/check-structure.mjs.`,
  );
  process.exit(1);
}

console.log('Folder structure check passed.');
