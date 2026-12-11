import { describe, expect, it } from 'vitest';
import { resolveProviderMode } from './agent.js';

describe('QA provider selection', () => {
  it('uses offline audit mode without pretending a model was called', () => {
    expect(resolveProviderMode('')).toBe('offline-mcp');
    expect(resolveProviderMode(undefined)).toBe('offline-mcp');
  });
  it('enables the live model adapter only for a supplied key', () => {
    expect(resolveProviderMode('key-presence-check-only')).toBe('anthropic');
  });
});
