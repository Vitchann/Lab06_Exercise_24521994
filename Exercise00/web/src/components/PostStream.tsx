import { useState } from 'react';
import type { Post } from '../types/feed';

type Props = { posts: Post[]; loading: boolean; onRetry: () => void };

export function PostStream({ posts, loading, onRetry }: Props) {
  const [liked, setLiked] = useState<Set<string>>(() => new Set());
  const [verified, setVerified] = useState<Set<string>>(() => new Set());
  const [failedMedia, setFailedMedia] = useState<Set<string>>(() => new Set());
  const [notice, setNotice] = useState('');
  const toggle = (set: Set<string>, id: string, setter: (next: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id); else next.add(id);
    setter(next);
  };
  if (loading) return <div className="state-card" role="status">Loading community submissions…</div>;
  if (!posts.length) return <div className="state-card"><span className="state-icon">⌁</span><h3>No submissions yet</h3><p>When the community shares evidence, it will appear here.</p><button className="text-button" onClick={onRetry}>Refresh feed</button></div>;
  return <div className="post-list" aria-label="Community evidence posts">
    {notice && <span className="sr-only" role="status">{notice}</span>}
    {posts.map((post) => {
      const isLiked = liked.has(post._id); const isVerified = verified.has(post._id);
      return <article className="post-card" key={post._id}>
        <header className="post-header"><div className="avatar avatar-small">{post.username.slice(0, 2).toUpperCase()}</div><div className="post-author"><strong>{post.username}</strong><span>Community contributor · {new Date(post.createdAt).toLocaleDateString()}</span></div><span className="post-menu-label">EVIDENCE</span></header>
        <p className="post-caption">{post.caption}</p>{failedMedia.has(post._id) ? <div className="post-media post-media-fallback" role="img" aria-label={`Media preview unavailable for ${post.username}'s post`}><strong>MEDIA PREVIEW UNAVAILABLE</strong><span>Open the original evidence link when connectivity is available.</span></div> : <img className="post-media" src={post.mediaUrl} alt={`Evidence submitted by ${post.username}: ${post.caption}`} loading="lazy" onError={() => setFailedMedia((current) => new Set(current).add(post._id))} />}
        <footer className="post-actions"><button className="action-button" type="button" aria-pressed={isLiked} aria-label={`${isLiked ? 'Unlike' : 'Like'} evidence from ${post.username}`} onClick={() => toggle(liked, post._id, setLiked)}><span aria-hidden="true">♡</span> {isLiked ? 'Supported' : 'Support'}</button><button className="action-button" type="button" aria-pressed={isVerified} aria-label={`${isVerified ? 'Remove verification from' : 'Verify'} evidence from ${post.username}`} onClick={() => toggle(verified, post._id, setVerified)}><span aria-hidden="true">✓</span> {isVerified ? 'Verified' : 'Verify'}</button><button className="action-button" type="button" aria-label={`Share evidence from ${post.username}`} onClick={() => { void navigator.clipboard?.writeText(post.mediaUrl); setNotice('Evidence link copied.'); }}><span aria-hidden="true">↗</span> Share</button></footer>
      </article>;
    })}
  </div>;
}
