import { describe, expect, it } from 'vitest';
import { demoPosts, PostSchema } from './feed';
import { mergePostDelta } from './feed-utils';

describe('feed contracts', () => {
  it('validates sample posts at the network boundary', () => {
    expect(demoPosts.every((post) => PostSchema.safeParse(post).success)).toBe(true);
    expect(PostSchema.safeParse({ ...demoPosts[0], mediaUrl: 'javascript:alert(1)' }).success).toBe(false);
  });
  it('prepends each Pusher delta once by _id', () => {
    const existing = demoPosts[0];
    expect(existing).toBeDefined();
    expect(mergePostDelta(demoPosts, existing!)).toHaveLength(demoPosts.length);
    expect(mergePostDelta(demoPosts, { ...existing!, _id: 'new-post' })[0]?._id).toBe('new-post');
  });
});
