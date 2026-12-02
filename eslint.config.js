import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['**/node_modules/**', '**/.next/**', '**/next-env.d.ts', '**/dist/**', '**/build/**', 'apps/web/src/generated/prisma/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['apps/web/tests/{book-content-protection,corporate-page,meeting-panel,privacy-browser,terms-of-use}.mjs'],
    // Browser callbacks are serialized by Playwright. These globals exist only
    // in that callback context; Node utilities remain explicit imports.
    languageOptions: { globals: Object.fromEntries([
      'console', 'process', 'Buffer', 'ClipboardEvent', 'DragEvent',
      'document', 'window', 'location', 'getComputedStyle', 'innerWidth',
      'innerHeight', 'requestAnimationFrame', 'MouseEvent', 'Event', 'KeyboardEvent',
      'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLSelectElement', 'HTMLElement',
      'Node', 'navigator', 'localStorage', 'sessionStorage', 'fetch', 'URL',
      'createImageBitmap', 'OffscreenCanvas', 'setTimeout', 'clearTimeout',
    ].map(name => [name, 'readonly'])) },
  },
  {
    // Node-only scripts: the Prisma seed and config files, none of which run in a browser.
    files: ['**/prisma/seed.ts', '**/*.config.{js,mjs,ts}'],
    languageOptions: {
      globals: {
        console: 'readonly',
        process: 'readonly',
        URL: 'readonly',
      },
    },
  },
  {
    files: ['apps/web/src/server/services/**/*.ts'],
    rules: {
      // Keeps the business layer framework-free so it can be lifted out of Next.js without a rewrite.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['next', 'next/*', 'server-only'],
              message: 'Services must stay framework-agnostic. Handle Next.js concerns in the route handler.',
            },
          ],
        },
      ],
    },
  },
);
