import { baseConfig } from './packages/eslint-config/base.js';

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...baseConfig,
  {
    ignores: [
      'node_modules/',
      'dist/',
      '.next/',
      '.turbo/',
      'coverage/',
      'apps/web/**',
      'apps/storefront/**',
      'apps/api/**',
    ],
  },
];
