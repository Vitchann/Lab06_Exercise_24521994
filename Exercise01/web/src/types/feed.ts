import { z } from 'zod';

export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1),
  caption: z.string().min(1).max(500),
  mediaUrl: z.url({ protocol: /^https$/ }),
  createdAt: z.string().datetime(),
});
export type Post = z.infer<typeof PostSchema>;

export const StorySchema = z.object({
  id: z.string(),
  username: z.string(),
  label: z.string(),
  initials: z.string(),
  tone: z.enum(['mint', 'blue', 'violet', 'amber']),
});
export type Story = z.infer<typeof StorySchema>;

export const PostsResponseSchema = z.array(PostSchema);

export const demoPosts: Post[] = [
  { _id: 'demo-1', authorUid: 'demo-user-1', username: 'maya.chen', caption: 'Timestamped match footage from the 62nd minute. The original clip is preserved with the source link.', mediaUrl: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80', createdAt: '2026-12-10T15:42:00.000Z' },
  { _id: 'demo-2', authorUid: 'demo-user-2', username: 'fieldnotes', caption: 'Community timeline cross-check: two independent recordings show the same sequence of events.', mediaUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80', createdAt: '2026-12-10T14:18:00.000Z' },
];

export const demoStories: Story[] = [
  { id: 's1', username: 'maya.chen', label: 'New footage', initials: 'MC', tone: 'mint' },
  { id: 's2', username: 'fieldnotes', label: 'Timeline', initials: 'FN', tone: 'blue' },
  { id: 's3', username: 'sideline', label: 'Witness', initials: 'SL', tone: 'violet' },
  { id: 's4', username: 'community', label: 'Updates', initials: 'CO', tone: 'amber' },
];
