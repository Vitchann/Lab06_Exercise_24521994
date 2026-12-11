import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from './app.js';

describe('Lab 6 API demo and auth boundaries', () => {
  it('serves health without production credentials', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });
  it('serves a demo feed without MongoDB', async () => {
    const response = await request(app).get('/api/v2/posts');
    expect(response.status).toBe(200);
    expect(response.headers['x-demo-mode']).toBe('true');
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body[0]).toHaveProperty('_id');
  });
  it('rejects missing Bearer tokens on mutation routes', async () => {
    expect((await request(app).post('/api/v2/media/sign').send({ mimeType: 'image/png', size: 1024 })).status).toBe(401);
    expect((await request(app).post('/api/v2/posts').send({ caption: 'test caption', mediaUrl: 'https://example.com/a.png', publicId: 'x' })).status).toBe(401);
  });
  it('rejects unknown routes with JSON', async () => {
    const response = await request(app).get('/not-found');
    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Route not found.');
  });
});
