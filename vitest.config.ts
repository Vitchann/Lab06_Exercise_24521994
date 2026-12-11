import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['Exercise00/**/src/**/*.test.ts', 'Exercise01/**/src/**/*.test.ts', 'Exercise02/**/src/**/*.test.ts', 'Exercise03/**/src/**/*.test.ts'],
    coverage: { reporter: ['text', 'html'] },
  },
});
