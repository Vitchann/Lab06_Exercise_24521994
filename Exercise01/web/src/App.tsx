import { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AuthDialog } from './components/AuthDialog';
import { MediaUpload } from './components/MediaUpload';
import { PostStream } from './components/PostStream';
import { useSocialFeed } from './hooks/useSocialFeed';
import { auth, firebaseConfigured } from './lib/firebase';
import { demoStories } from './types/feed';
import './styles.css';

export default function App() {
  const feed = useSocialFeed();
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, setUser);
  }, []);

  const refresh = feed.refresh;
  const addPost = () => window.setTimeout(refresh, 350);

  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#top" aria-label="S3T Pulse home"><span className="brand-mark">P</span><span>S3T<span className="brand-light">PULSE</span></span></a><nav className="top-nav" aria-label="Main navigation"><a className="nav-active" href="#feed">Evidence feed</a><a href="#about">How it works</a></nav><div className="top-actions"><span className="live-indicator"><i /> COMMUNITY LIVE</span>{user ? <button className="profile-button" onClick={() => void signOut(auth!)} aria-label={`Sign out ${user.email ?? 'account'}`}><span className="avatar avatar-small">{(user.email ?? 'U').slice(0, 1).toUpperCase()}</span><span className="profile-name">{user.displayName ?? user.email}</span></button> : <button className="sign-in-button" onClick={() => setAuthOpen(true)}>Sign in <span>↗</span></button>}</div></header>

    <main id="top">
      <section className="hero"><div className="hero-copy"><p className="eyebrow"><span className="eyebrow-line" /> OPEN RECORD · COMMUNITY VERIFIED</p><h1>Media deserves<br /><em>to be seen.</em></h1><p className="hero-text">A community-built record of the moments that matter. Share what you know. Verify what you see. Keep the full picture in view.</p><a className="hero-link" href="#feed">Explore the feed <span>↓</span></a></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><span>●</span></div><div className="art-label art-label-top">FIELD REPORT <b>01</b></div><div className="art-label art-label-bottom"><i/> OPEN SOURCE EVIDENCE</div><div className="art-cross">+</div></div><div className="hero-index">01 <span>/</span> 04</div></section>

      <div className="content-layout" id="feed"><section className="main-column"><section className="stories-section" aria-labelledby="stories-title"><div className="section-heading"><div><p className="eyebrow">FROM THE FIELD</p><h2 id="stories-title">Live stories <span className="count-pill">{demoStories.length}</span></h2></div><button className="subtle-link" onClick={() => setAuthOpen(true)}>Your story <span>＋</span></button></div><div className="stories-row">{demoStories.map((story) => <button className="story-item" key={story.id} onClick={() => setAuthOpen(true)} aria-label={`${story.label} story by ${story.username}`}><span className={`story-ring tone-${story.tone}`}><span className="story-avatar">{story.initials}</span><i>＋</i></span><span className="story-name">{story.username}</span><span className="story-label">{story.label}</span></button>)}</div></section>

        <section className="submission-card" aria-labelledby="submit-title"><div className="section-heading submit-heading"><div><p className="eyebrow">ADD TO THE RECORD</p><h2 id="submit-title">Share your media securely</h2></div><span className="privacy-mark">◈ &nbsp; VERIFIED SUBMISSIONS</span></div><MediaUpload onCreated={addPost} /></section>

        <section className="feed-section"><div className="section-heading feed-heading"><div><p className="eyebrow">COMMUNITY DOSSIER</p><h2>Latest evidence <span className="live-dot" /></h2></div><button className="filter-button" onClick={refresh}>Newest first <span>⌄</span></button></div>{feed.demo && <p className="demo-notice" role="status">DEMO MODE <span>Showing sample community evidence. Connect the API to load live submissions.</span></p>}{feed.error && !feed.demo && <p className="demo-notice">Feed unavailable <span>{feed.error}</span></p>}<PostStream posts={feed.posts} loading={feed.loading} onRetry={refresh} /></section></section>

      <aside className="side-column"><section className="context-card" id="about"><p className="eyebrow">WHY THIS EXISTS</p><h3>A record built<br />together.</h3><p>This space brings together community submissions and documented sources in one transparent, evolving timeline.</p><div className="context-rule"/><div className="context-stat"><span>01</span><div><strong>Context first</strong><small>Every post carries a source note.</small></div></div><div className="context-stat"><span>02</span><div><strong>Community checked</strong><small>Evidence stays open to review.</small></div></div><div className="context-stat"><span>03</span><div><strong>Built to last</strong><small>Uploads go directly to secure storage.</small></div></div></section><section className="side-note"><span className="note-icon">↗</span><p>Have a source to add?</p><button onClick={() => document.getElementById('submit-title')?.scrollIntoView({ behavior: 'smooth' })}>Contribute to the record <span>→</span></button></section><div className="side-caption">S3T · COMMUNITY EVIDENCE PROJECT<br />OPEN RECORD. SHARED RESPONSIBILITY.</div></aside></div>
    </main><footer className="site-footer"><span>© 2026 LAB 06 MEDIA</span><span className="footer-center">COMMUNITY EVIDENCE · BUILT WITH CARE</span><span>{firebaseConfigured ? 'AUTH CONFIGURED' : 'DEMO AUTH'} <i /></span></footer>
    <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
  </div>;
}
