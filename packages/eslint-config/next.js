import { baseConfig } from './base.js';

/** @type {import("eslint").Linter.Config[]} */
const config = [
  ...baseConfig,
  {
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*'],
              message: 'Prefer absolute imports using @/ alias.',
            },
          ],
        },
      ],
    },
  },
];

export default config;
