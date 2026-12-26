import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  House,
  ImagePlus,
  ListChecks,
  MessageCircle,
  Moon,
  MoreHorizontal,
  Search,
  Send,
  Sparkles,
  Sun,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { api, clearToken, getToken, saveToken } from './api.js';
import { ChatTab, HomeTab, LeaderboardTab, TasksTab } from './TabPages.jsx';

const FILTERS = [
  { value: 'recent', label: 'All posts' },
  { value: 'for-you', label: 'For you' },
  { value: 'liked', label: 'Most liked' },
  { value: 'commented', label: 'Most commented' },
];

function Avatar({ name = 'Guest', size = 'normal' }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <span className={`avatar avatar--${size}`} aria-label={`${name}'s avatar`}>
      {initials || '?'}
    </span>
  );
}

function timeAgo(date) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function AuthDialog({ onClose, onSuccess }) {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await api.authenticate(mode, values);
      saveToken(result.token);
      onSuccess(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="icon-button dialog-close" onClick={onClose} aria-label="Close sign in">
          <X size={20} />
        </button>
        <div className="dialog-mark"><Sparkles size={23} /></div>
        <p className="eyebrow">WELCOME TO THE COMMUNITY</p>
        <h2 id="auth-title">{mode === 'login' ? 'Good to see you' : 'Create your account'}</h2>
        <p className="dialog-copy">
          {mode === 'login'
            ? 'Sign in to share a post and join the conversation.'
            : 'Join in and share what’s happening in your world.'}
        </p>
        <form onSubmit={submit} className="auth-form">
          {mode === 'signup' && (
            <label>
              Username
              <input
                autoComplete="username"
                minLength="3"
                maxLength="24"
                pattern="[A-Za-z0-9_]+"
                placeholder="e.g. alex_morgan"
                required
                value={values.username}
                onChange={(event) => setValues({ ...values, username: event.target.value })}
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              value={values.email}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength="8"
              placeholder="At least 8 characters"
              required
              value={values.password}
              onChange={(event) => setValues({ ...values, password: event.target.value })}
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button auth-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            {!busy && <ArrowRight size={17} />}
          </button>
        </form>
        <p className="auth-switch">
          {mode === 'login' ? 'New around here?' : 'Already have an account?'}{' '}
          <button
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </div>
  );
}

function PostCard({ post, user, onLike, onComment, onRequireAuth }) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const liked = Boolean(user && post.likes.some((like) => like.userId === user.id));
  const namesWhoLiked = post.likes.slice(0, 3).map((like) => like.username).join(', ');

  async function submitComment(event) {
    event.preventDefault();
    const text = comment.trim();
    if (!text) return;
    if (!user) {
      onRequireAuth();
      return;
    }
    setBusy(true);
    try {
      const saved = await onComment(post._id, text);
      if (saved) setComment('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="post-card">
      <header className="post-header">
        <Avatar name={post.author.displayName} />
        <div className="post-author">
          <strong>{post.author.displayName}</strong>
          <span>@{post.author.username} <span className="meta-dot">·</span> {timeAgo(post.createdAt)}</span>
        </div>
        <button className="icon-button post-more" aria-label="More post options">
          <MoreHorizontal size={22} />
        </button>
      </header>
      {post.text && <p className="post-text">{post.text}</p>}
      {post.image && <img className="post-image" src={post.image} alt={`Image shared by ${post.author.displayName}`} />}
      <div className="post-actions">
        <button
          className={`post-action${liked ? ' post-action--liked' : ''}`}
          onClick={() => user ? onLike(post._id) : onRequireAuth()}
          aria-label={liked ? 'Unlike post' : 'Like post'}
          title={namesWhoLiked ? `Liked by ${namesWhoLiked}` : 'Be the first to like this'}
        >
          <Heart size={21} fill={liked ? 'currentColor' : 'none'} />
          <span>{post.likeCount}</span>
        </button>
        <button
          className={`post-action${commentsOpen ? ' post-action--active' : ''}`}
          onClick={() => setCommentsOpen(!commentsOpen)}
          aria-expanded={commentsOpen}
          aria-label="Show comments"
        >
          <MessageCircle size={21} />
          <span>{post.commentCount}</span>
        </button>
        {namesWhoLiked && <span className="liked-by">{namesWhoLiked}{post.likes.length > 3 ? ` +${post.likes.length - 3}` : ''} liked this</span>}
      </div>
      {commentsOpen && (
        <section className="comments-section" aria-label="Comments">
          {post.comments.length > 0 ? (
            <div className="comment-list">
              {post.comments.map((item) => (
                <div className="comment-row" key={item._id}>
                  <Avatar name={item.username} size="small" />
                  <p><strong>{item.username}</strong> {item.text}</p>
                  <time>{timeAgo(item.createdAt)}</time>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-comments">Be the first to say something kind.</p>
          )}
          <form className="comment-form" onSubmit={submitComment}>
            <Avatar name={user?.displayName || 'Guest'} size="small" />
            <input
              aria-label="Write a comment"
              maxLength="500"
              placeholder={user ? 'Write a comment…' : 'Sign in to join the conversation'}
              value={comment}
              onFocus={() => { if (!user) onRequireAuth(); }}
              onChange={(event) => setComment(event.target.value)}
            />
            <button type="submit" disabled={busy || !comment.trim()} aria-label="Send comment">
              <Send size={17} />
            </button>
          </form>
        </section>
      )}
    </article>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState('recent');
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState('');
  const [postText, setPostText] = useState('');
  const [postImage, setPostImage] = useState('');
  const [imageName, setImageName] = useState('');
  const [posting, setPosting] = useState(false);
  const [composerError, setComposerError] = useState('');
  const [dark, setDark] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const fileRef = useRef(null);
  const feedRef = useRef(null);

  useEffect(() => {
    if (!getToken()) return;
    api.getMe()
      .then((result) => setUser(result.user))
      .catch(() => {
        clearToken();
      });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setFeedError('');
    api.getPosts({ page, limit: 8, sort: filter, q: query }, controller.signal)
      .then((result) => {
        if (!active) return;
        setPosts((current) => page === 1 ? result.posts : [...current, ...result.posts]);
        setHasMore(result.hasMore);
      })
      .catch((error) => {
        if (active && error.name !== 'AbortError') setFeedError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [filter, query, page]);

  const updatePost = useCallback((updatedPost) => {
    setPosts((current) => current.map((post) => post._id === updatedPost._id ? updatedPost : post));
  }, []);

  async function refreshUserData() {
    if (!getToken()) return;
    const result = await api.getMe();
    setUser(result.user);
  }

  async function handleLike(id) {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    try {
      const result = await api.toggleLike(id);
      updatePost(result.post);
      await refreshUserData();
    } catch (error) {
      setFeedError(error.message);
    }
  }

  async function handleComment(id, text) {
    try {
      const result = await api.addComment(id, text);
      updatePost(result.post);
      await refreshUserData();
      return true;
    } catch (error) {
      setFeedError(error.message);
      return false;
    }
  }

  async function createPost(event) {
    event.preventDefault();
    setComposerError('');
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (!postText.trim() && !postImage) {
      setComposerError('Add some text or choose an image to share.');
      return;
    }
    setPosting(true);
    try {
      const result = await api.createPost({ text: postText.trim(), image: postImage || undefined });
      setPosts((current) => [result.post, ...current]);
      await refreshUserData();
      setPostText('');
      setPostImage('');
      setImageName('');
      if (fileRef.current) fileRef.current.value = '';
      setFilter('recent');
      setQuery('');
      setSearchInput('');
      setPage(1);
    } catch (error) {
      setComposerError(error.message);
    } finally {
      setPosting(false);
    }
  }

  function chooseImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setComposerError('Choose a JPG, PNG, WEBP, or GIF image.');
      event.target.value = '';
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setComposerError('Images must be 4 MB or smaller.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPostImage(String(reader.result));
      setImageName(file.name);
      setComposerError('');
    };
    reader.onerror = () => setComposerError('The image could not be read. Please try another file.');
    reader.readAsDataURL(file);
  }

  function completeAuth(authenticatedUser) {
    setUser(authenticatedUser);
    setAuthOpen(false);
    setFeedError('');
  }

  function signOut() {
    clearToken();
    setUser(null);
  }

  const taskProgress = user?.dailyTasks || { postsToday: 0, interactionsToday: 0, interactionGoal: 15 };
  const completedInteractions = Math.min(taskProgress.interactionsToday, taskProgress.interactionGoal);
  const dailyPointsLeft = (taskProgress.postsToday ? 0 : 100) + ((taskProgress.interactionGoal - completedInteractions) * 5);

  return (
    <div className={`app-shell${dark ? ' app-shell--dark' : ''}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#" aria-label="Social home" onClick={(event) => {
            event.preventDefault();
            setActiveTab('home');
          }}>
            <span className="brand-symbol"><Users size={20} /></span>
            <span>social<span className="brand-period">.</span></span>
          </a>
          <div className="topbar-right">
            <span className="points-pill"><Sparkles size={16} /> {user?.points || 0} <span>pts</span></span>
            <button className="theme-toggle" onClick={() => setDark(!dark)} aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}>
              {dark ? <Moon size={19} /> : <Sun size={20} />}
            </button>
            {user ? (
              <div className="account-menu">
                <button className="account-trigger" onClick={signOut} title="Sign out">
                  <Avatar name={user.displayName} size="small" />
                  <span>{user.displayName}</span>
                  <ChevronDown size={15} />
                </button>
              </div>
            ) : (
              <button className="signin-button" onClick={() => setAuthOpen(true)}>Sign in</button>
            )}
          </div>
        </div>
      </header>

      <main className="page-content">
        {activeTab === 'home' && <HomeTab user={user} posts={posts} onNavigate={setActiveTab} />}
        {activeTab === 'tasks' && <TasksTab user={user} onNavigate={setActiveTab} onRequireAuth={() => setAuthOpen(true)} />}
        {activeTab === 'leaderboard' && <LeaderboardTab user={user} />}
        {activeTab === 'chat' && <ChatTab user={user} onRequireAuth={() => setAuthOpen(true)} />}
        {activeTab === 'social' && (
          <>
        <section className="welcome-row">
          <div>
            <p className="eyebrow">YOUR COMMUNITY, YOUR MOMENTS</p>
            <h1>Social <span>feed</span></h1>
            <p className="welcome-subtitle">A little inspiration from your people.</p>
          </div>
          <label className="search-box">
            <Search size={19} />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search people or posts…"
              aria-label="Search people or posts"
            />
            {searchInput && <button className="search-clear" onClick={() => setSearchInput('')} aria-label="Clear search"><X size={15} /></button>}
          </label>
        </section>

        <section className="rewards-card" aria-label="Daily social rewards">
          <div className="rewards-heading">
            <span className="rewards-icon"><Trophy size={22} /></span>
            <div>
              <h2>Daily social rewards</h2>
              <p>Good things happen when you share.</p>
            </div>
            <span className="rewards-balance">{user ? `+${dailyPointsLeft} pts left` : 'Sign in to earn'}</span>
          </div>
          <div className="reward-row">
            <span className="reward-icon reward-icon--gold"><ImagePlus size={20} /></span>
            <span className="reward-copy"><strong>Share your first post</strong><small>Share a moment with the community</small></span>
            <span className="reward-points">{taskProgress.postsToday ? 'Complete' : '+100 pts'}</span>
          </div>
          <div className="reward-row reward-row--blue">
            <span className="reward-icon reward-icon--blue"><Heart size={20} fill="currentColor" /></span>
            <span className="reward-copy"><strong>Like & comment on posts</strong><small>Spread a little kindness today</small></span>
            <span className="reward-progress"><Check size={14} /> {completedInteractions} / {taskProgress.interactionGoal}</span>
          </div>
        </section>

        <section className="composer-card" aria-label="Create a post">
          <div className="composer-title-row">
            <div>
              <h2>Create a post</h2>
              <p>What’s on your mind today?</p>
            </div>
            <span className="first-post-note"><Sparkles size={14} /> First post of the day earns +100 pts</span>
          </div>
          <form onSubmit={createPost}>
            <div className="composer-input-row">
              {user && <Avatar name={user.displayName} />}
              <textarea
                value={postText}
                maxLength="2000"
                onChange={(event) => setPostText(event.target.value)}
                placeholder={user ? 'Share something with your community…' : 'Sign in to share what’s on your mind…'}
                aria-label="Post text"
                onFocus={() => { if (!user) setAuthOpen(true); }}
              />
            </div>
            {postImage && (
              <div className="image-preview">
                <img src={postImage} alt="Selected post preview" />
                <span>{imageName}</span>
                <button type="button" className="icon-button" onClick={() => {
                  setPostImage('');
                  setImageName('');
                  if (fileRef.current) fileRef.current.value = '';
                }} aria-label="Remove selected image"><X size={17} /></button>
              </div>
            )}
            <div className="composer-footer">
              <div className="composer-tools">
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={chooseImage} hidden />
                <button type="button" className="tool-button" onClick={() => {
                  if (!user) setAuthOpen(true);
                  else fileRef.current?.click();
                }}>
                  <ImagePlus size={19} /><span>Photo</span>
                </button>
                <span className="composer-hint">{postText.length}/2000</span>
              </div>
              <button className="primary-button post-submit" disabled={posting || (!postText.trim() && !postImage)}>
                {posting ? 'Sharing…' : 'Share post'} <Send size={16} />
              </button>
            </div>
            {composerError && <p className="form-error composer-error" role="alert">{composerError}</p>}
          </form>
        </section>

        <section className="feed-section" ref={feedRef}>
          <div className="feed-heading">
            <div>
              <h2>Community posts</h2>
              <p>Find your next bit of inspiration.</p>
            </div>
            <span className="feed-count"><Users size={16} /> Everyone</span>
          </div>
          <div className="filter-row" role="tablist" aria-label="Sort posts">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                role="tab"
                aria-selected={filter === item.value}
                className={`filter-chip${filter === item.value ? ' filter-chip--active' : ''}`}
                onClick={() => {
                  setFilter(item.value);
                  setPage(1);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {feedError && <div className="error-banner" role="alert">{feedError}</div>}
          <div className="post-list">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                user={user}
                onLike={handleLike}
                onComment={handleComment}
                onRequireAuth={() => setAuthOpen(true)}
              />
            ))}
          </div>
          {loading && (
            <div className="loading-card" aria-live="polite">
              <span className="loading-spinner" /> Loading the latest posts…
            </div>
          )}
          {!loading && posts.length === 0 && !feedError && (
            <div className="empty-state">
              <span className="empty-icon"><MessageCircle size={26} /></span>
              <h3>{query ? 'No posts found' : 'It’s a little quiet here'}</h3>
              <p>{query ? 'Try another search, or clear your search to see every post.' : 'Be the first to share a moment with the community.'}</p>
              {!query && <button className="text-button" onClick={() => document.querySelector('.composer-card textarea')?.focus()}>Create the first post <ArrowRight size={15} /></button>}
            </div>
          )}
          {!loading && hasMore && (
            <button className="load-more" onClick={() => setPage((current) => current + 1)}>Load more posts <ChevronDown size={17} /></button>
          )}
        </section>
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        <button className={activeTab === 'home' ? 'nav-active' : ''} aria-current={activeTab === 'home' ? 'page' : undefined} onClick={() => setActiveTab('home')}><span className="nav-icon"><House size={20} /></span><span>Home</span></button>
        <button className={activeTab === 'tasks' ? 'nav-active' : ''} aria-current={activeTab === 'tasks' ? 'page' : undefined} onClick={() => setActiveTab('tasks')}><span className="nav-icon"><ListChecks size={20} /></span><span>Tasks</span></button>
        <button className={activeTab === 'social' ? 'nav-active' : ''} aria-current={activeTab === 'social' ? 'page' : undefined} onClick={() => setActiveTab('social')}><span className="nav-icon"><Users size={21} /></span><span>Social</span></button>
        <button className={activeTab === 'leaderboard' ? 'nav-active' : ''} aria-current={activeTab === 'leaderboard' ? 'page' : undefined} onClick={() => setActiveTab('leaderboard')}><span className="nav-icon"><Trophy size={20} /></span><span>Leaderboard</span></button>
        <button className={activeTab === 'chat' ? 'nav-active' : ''} aria-current={activeTab === 'chat' ? 'page' : undefined} onClick={() => setActiveTab('chat')}><span className="nav-icon"><MessageCircle size={21} /></span><span>Chat</span></button>
      </nav>

      {authOpen && <AuthDialog onClose={() => setAuthOpen(false)} onSuccess={completeAuth} />}
    </div>
  );
}

export default App;
