import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { app } from './index.js';

afterEach(() => vi.unstubAllEnvs());
describe('Audit dashboard API', () => {
  it('labels an unconfigured history honestly', async () => {
    vi.stubEnv('MONGODB_URI', '');
    const response = await request(app).get('/api/audits');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ demo: true, records: [] });
  });
  it('runs the real read-only audits without claiming database persistence', async () => {
    vi.stubEnv('MONGODB_URI', '');
    const response = await request(app).post('/api/audits/run');
    expect(response.status).toBe(200);
    expect(response.body.persisted).toBe(false);
    expect(Array.isArray(response.body.secretFindings)).toBe(true);
    expect(Array.isArray(response.body.accessibilityFindings)).toBe(true);
    expect(JSON.stringify(response.body)).not.toContain('replacementContent');
  }, 20_000);
});
