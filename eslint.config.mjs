import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import prettierCompat from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

const sourceFiles = ['**/*.{js,mjs,cjs,jsx,ts,tsx,mts,cts}'];
const typeScriptFiles = ['**/*.{ts,tsx,mts,cts}'];
const configFiles = ['**/*.{js,mjs,cjs}'];

const ADR = 'see docs/architecture/016-clean-architecture-layers.md';

const layer = (...names) => names.flatMap((name) => [`**/${name}`, `**/${name}/**`]);

const NEXT = ['next', 'next/*'];
const OPENNEXT = ['@opennextjs/*'];
const DRIZZLE = ['drizzle-orm', 'drizzle-orm/*'];

const boundary = ({ files, forbidden }) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: forbidden.map(([group, rule]) => ({
          group,
          message: `${rule}, ${ADR}`,
        })),
      },
    ],
  },
});

const layerBoundaries = [
  boundary({
    files: ['src/domain/**'],
    forbidden: [
      [
        layer('application', 'infrastructure', 'app', 'worker', 'lib'),
        'domain must stay pure and import only other domain files',
      ],
      [
        [...NEXT, 'react', 'react-dom', ...OPENNEXT, ...DRIZZLE, 'arctic', 'server-only'],
        'domain must stay pure: no framework, hosting, database or authentication packages',
      ],
    ],
  }),
  boundary({
    files: ['src/application/**'],
    forbidden: [[layer('app', 'worker'), 'application must not import the entry points']],
  }),
  boundary({
    files: ['src/infrastructure/**'],
    forbidden: [
      [
        layer('application', 'app', 'worker'),
        'infrastructure must not import application or the entry points',
      ],
      [
        [...NEXT, 'react', 'server-only', ...OPENNEXT],
        'infrastructure is shared with the worker and must not depend on Next.js, React, server-only or OpenNext',
      ],
    ],
  }),
  boundary({
    files: ['src/app/**'],
    forbidden: [
      [layer('infrastructure'), 'the website reaches infrastructure only through application'],
      [layer('worker'), 'the website must not import the worker'],
    ],
  }),
  boundary({
    files: ['src/worker/**'],
    forbidden: [
      [layer('app'), 'the worker must not import the website'],
      [
        [...NEXT, 'react', 'server-only', ...OPENNEXT],
        'the worker runs outside Next.js and must not depend on Next.js, React, server-only or OpenNext',
      ],
    ],
  }),
  boundary({
    files: ['src/lib/**'],
    forbidden: [
      [
        layer('application', 'infrastructure', 'app', 'worker', 'domain'),
        'lib holds generic utilities and strings and must not import any other layer',
      ],
    ],
  }),
];

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'coverage/**',
      'test-results/**',
      'playwright-report/**',
      'blob-report/**',
      '.open-next/**',
      '**/.wrangler/**',
      'next-env.d.ts',
    ],
  },

  { files: sourceFiles, extends: [js.configs.recommended] },

  {
    files: typeScriptFiles,
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  { files: configFiles, extends: [tseslint.configs.disableTypeChecked] },

  {
    files: sourceFiles,
    extends: [
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
      nextPlugin.configs['core-web-vitals'],
    ],
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      'react/jsx-no-literals': ['error', { noStrings: true, ignoreProps: true }],
      'react/forbid-dom-props': ['error', { forbid: ['style'] }],
      'react/forbid-component-props': ['error', { forbid: ['style'] }],
      '@next/next/no-html-link-for-pages': 'off',
    },
  },

  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { console: 'readonly', process: 'readonly' } },
  },

  ...layerBoundaries,

  { files: sourceFiles, extends: [prettierCompat] },
);
