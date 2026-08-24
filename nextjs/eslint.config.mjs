import { FlatCompat } from '@eslint/eslintrc';
import { fileURLToPath } from 'node:url';

const baseDirectory = fileURLToPath(new URL('.', import.meta.url));
const compat = new FlatCompat({ baseDirectory });

export default [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    ignores: [
      '.next/**',
      '.playwright-cli/**',
      'output/**',
      'design-baseline/**',
      'next-env.d.ts',
    ],
  },
];
