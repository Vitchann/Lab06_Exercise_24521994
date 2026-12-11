import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { app } from './index.js';

afterEach(() => vi.unstubAllEnvs());
describe('Verification API', () => {
  it('returns an empty, explicitly labeled history without database credentials', async () => {
    vi.stubEnv('MONGODB_URI', '');
    const response = await request(app).get('/api/verification');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ demo: true, records: [] });
  });
  it('does not present configured CI gates as executed successes', async () => {
    const response = await request(app).get('/api/summary');
    expect(response.body.checks).toHaveLength(5);
    expect(response.body.checks.every((check: { status: string }) => check.status === 'configured')).toBe(true);
  });
  it('rejects unauthorized writes', async () => {
    vi.stubEnv('VERIFICATION_WRITE_TOKEN', '');
    expect((await request(app).post('/api/verification').send({})).status).toBe(401);
  });
  it('validates operator input before attempting database access', async () => {
    vi.stubEnv('VERIFICATION_WRITE_TOKEN', 'unit-test-operator');
    const response = await request(app).post('/api/verification').set('Authorization', 'Bearer unit-test-operator').send({ exercise: '99', check: 'test', result: 'passed' });
    expect(response.status).toBe(400);
  });
  it('explains unavailable persistence to an authorized operator', async () => {
    vi.stubEnv('VERIFICATION_WRITE_TOKEN', 'unit-test-operator'); vi.stubEnv('MONGODB_URI', '');
    const response = await request(app).post('/api/verification').set('Authorization', 'Bearer unit-test-operator').send({ exercise: '03', check: 'npm run lint', result: 'passed' });
    expect(response.status).toBe(503);
  });
});
