import { baseConfig } from './base.js';

/** @type {import("eslint").Linter.Config[]} */
const config = [
  ...baseConfig,
  {
    rules: {
      '@typescript-eslint/no-floating-promises': 'off',
    },
  },
];

export default config;
