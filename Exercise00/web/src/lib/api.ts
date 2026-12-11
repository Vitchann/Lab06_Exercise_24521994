import { PostSchema, PostsResponseSchema, type Post } from '../types/feed';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
const MEDIA_API_BASE = import.meta.env.VITE_MEDIA_API_BASE_URL ?? API_BASE;

export async function getPosts(signal?: AbortSignal): Promise<Post[]> {
  const response = await fetch(`${API_BASE}/api/v2/posts`, signal ? { signal } : {});
  if (!response.ok) throw new Error(`Could not load posts (${response.status})`);
  if (response.headers.get('X-Demo-Mode') === 'true') throw new Error('API is in demo mode.');
  return PostsResponseSchema.parse(await response.json());
}

export async function createPost(input: { caption: string; mediaUrl: string; publicId: string; uploadGrant: string }, token: string): Promise<Post> {
  const response = await fetch(`${MEDIA_API_BASE}/api/v2/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(`Could not save post (${response.status})`);
  return PostSchema.parse(await response.json());
}
