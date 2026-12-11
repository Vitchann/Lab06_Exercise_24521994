import { useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { getPosts } from '../lib/api';
import { demoPosts, PostSchema, type Post } from '../types/feed';
import { mergePostDelta } from '../types/feed-utils';

export function useSocialFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    void getPosts(controller.signal).then((items) => {
      setPosts(items);
      setDemo(false);
    }).catch((cause: unknown) => {
      if (controller.signal.aborted) return;
      setDemo(true);
      setPosts(demoPosts);
      setError(cause instanceof Error ? cause.message : 'API is unavailable');
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [requestId]);

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
    if (!key || !cluster) return;
    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe('posts');
    const onInserted = (payload: unknown) => {
      const parsed = PostSchema.safeParse(payload);
      if (!parsed.success) return;
      const post = parsed.data;
      setPosts((current) => mergePostDelta(current, post));
    };
    channel.bind('inserted', onInserted);
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, []);

  return { posts, setPosts, loading, error, demo, refresh: () => setRequestId((value) => value + 1) };
}
