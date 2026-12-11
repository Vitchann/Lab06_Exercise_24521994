import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['Exercise00/**/*.test.ts', 'Exercise01/**/*.test.ts', 'Exercise02/**/*.test.ts'],
    coverage: { reporter: ['text', 'html'] },
  },
});
