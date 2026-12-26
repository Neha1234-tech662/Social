import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Heart,
  ImagePlus,
  MessageCircle,
  Search,
  Send,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { api } from './api.js';

function TabHeading({ eyebrow, title, accent, description }) {
  return (
    <section className="welcome-row">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} <span>{accent}</span></h1>
        <p className="welcome-subtitle">{description}</p>
      </div>
    </section>
  );
}

export function HomeTab({ user, posts, onNavigate }) {
  const taskProgress = user?.dailyTasks || { postsToday: 0, interactionsToday: 0, interactionGoal: 15 };
  const interactions = Math.min(taskProgress.interactionsToday, taskProgress.interactionGoal);
  const remaining = (taskProgress.postsToday ? 0 : 100) + ((taskProgress.interactionGoal - interactions) * 5);

  return (
    <>
      <TabHeading
        eyebrow="YOUR COMMUNITY, YOUR MOMENTS"
        title={user ? `Welcome, ${user.displayName}` : 'Welcome to'}
        accent={user ? 'back' : 'social'}
        description="Your community, conversations, and daily goals in one place."
      />
      <section className="home-summary">
        <div className="home-summary-copy">
          <span className="home-summary-icon"><Sparkles size={23} /></span>
          <div>
            <p className="eyebrow">YOUR DAILY MOMENTUM</p>
            <h2>{user ? `${user.points || 0} points` : 'Make today a little more social'}</h2>
            <p>{user ? `${remaining} points available from today’s tasks.` : 'Sign in to earn points by sharing and engaging.'}</p>
          </div>
        </div>
        <button className="primary-button" onClick={() => onNavigate('social')}>
          Explore the feed <ArrowRight size={17} />
        </button>
      </section>

      <section className="home-shortcuts" aria-label="Quick links">
        <button className="shortcut-card shortcut-card--blue" onClick={() => onNavigate('social')}>
          <span className="shortcut-icon"><Users size={21} /></span>
          <strong>Community feed</strong>
          <small>Share posts and join the conversation</small>
          <ArrowRight size={17} />
        </button>
        <button className="shortcut-card shortcut-card--gold" onClick={() => onNavigate('tasks')}>
          <span className="shortcut-icon"><Check size={21} /></span>
          <strong>Daily tasks</strong>
          <small>{taskProgress.postsToday ? 'Your first post is done' : 'Earn up to 175 points today'}</small>
          <ArrowRight size={17} />
        </button>
        <button className="shortcut-card shortcut-card--purple" onClick={() => onNavigate('leaderboard')}>
          <span className="shortcut-icon"><Trophy size={21} /></span>
          <strong>Leaderboard</strong>
          <small>See how the community is doing</small>
          <ArrowRight size={17} />
        </button>
        <button className="shortcut-card shortcut-card--green" onClick={() => onNavigate('chat')}>
          <span className="shortcut-icon"><MessageCircle size={21} /></span>
          <strong>Chat</strong>
          <small>Send a private message</small>
          <ArrowRight size={17} />
        </button>
      </section>

      <section className="home-recent">
        <div className="feed-heading">
          <div>
            <h2>Latest from the community</h2>
            <p>A quick look at what people are sharing.</p>
          </div>
          <button className="text-button" onClick={() => onNavigate('social')}>View all <ArrowRight size={15} /></button>
        </div>
        {posts.length ? (
          <div className="home-post-list">
            {posts.slice(0, 3).map((post) => (
              <button className="home-post-preview" key={post._id} onClick={() => onNavigate('social')}>
                <span className="avatar">{post.author.displayName.trim().slice(0, 1).toUpperCase()}</span>
                <span className="home-post-copy">
                  <strong>{post.author.displayName}</strong>
                  <span>{post.text || 'Shared a photo with the community.'}</span>
                </span>
                <span className="home-post-stats"><Heart size={15} /> {post.likeCount}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="home-recent-empty">
            <MessageCircle size={21} />
            <span>No community posts yet. Be the first to share something.</span>
            <button className="text-button" onClick={() => onNavigate('social')}>Create a post <ArrowRight size={15} /></button>
          </div>
        )}
      </section>
    </>
  );
}

export function TasksTab({ user, onNavigate, onRequireAuth }) {
  const taskProgress = user?.dailyTasks || { postsToday: 0, interactionsToday: 0, interactionGoal: 15 };
  const interactions = Math.min(taskProgress.interactionsToday, taskProgress.interactionGoal);
  const earnedToday = (taskProgress.postsToday ? 100 : 0) + (interactions * 5);
  const remaining = 175 - earnedToday;

  return (
    <>
      <TabHeading
        eyebrow="SMALL ACTIONS, GOOD ENERGY"
        title="Daily"
        accent="tasks"
        description="A few simple ways to connect with your community."
      />
      {!user && (
        <div className="error-banner task-signin">
          Sign in to track your progress and collect points.
          <button className="text-button" onClick={onRequireAuth}>Sign in <ArrowRight size={15} /></button>
        </div>
      )}
      <section className="task-overview">
        <div>
          <p className="eyebrow">TODAY’S PROGRESS</p>
          <h2>{earnedToday} <span>/ 175 points</span></h2>
          <div className="task-progress-track" aria-label={`${earnedToday} of 175 points earned`}>
            <span style={{ width: `${Math.min((earnedToday / 175) * 100, 100)}%` }} />
          </div>
          <p>{remaining} points left to earn today</p>
        </div>
        <div className="task-overview-total">
          <Sparkles size={22} />
          <strong>{user?.points || 0}</strong>
          <span>Total points</span>
        </div>
      </section>
      <section className="task-list" aria-label="Daily tasks">
        <article className="task-card">
          <span className="task-icon task-icon--gold"><ImagePlus size={21} /></span>
          <div className="task-copy">
            <h2>Share your first post</h2>
            <p>Share a thought or photo with the community.</p>
            <div className="task-progress-track"><span style={{ width: taskProgress.postsToday ? '100%' : '0%' }} /></div>
          </div>
          <div className="task-reward">
            <span>{taskProgress.postsToday ? 'Complete' : '+100 pts'}</span>
            {taskProgress.postsToday ? <Check size={17} /> : <button onClick={() => onNavigate('social')}>Go to feed</button>}
          </div>
        </article>
        <article className="task-card">
          <span className="task-icon task-icon--blue"><Heart size={21} fill="currentColor" /></span>
          <div className="task-copy">
            <h2>Like or comment on posts</h2>
            <p>Each new like or comment earns 5 points, up to 15 actions.</p>
            <div className="task-progress-track"><span style={{ width: `${(interactions / taskProgress.interactionGoal) * 100}%` }} /></div>
            <small>{interactions} / {taskProgress.interactionGoal} actions today</small>
          </div>
          <div className="task-reward">
            <span>{interactions >= taskProgress.interactionGoal ? 'Complete' : `+${(taskProgress.interactionGoal - interactions) * 5} pts left`}</span>
            {interactions >= taskProgress.interactionGoal ? <Check size={17} /> : <button onClick={() => onNavigate('social')}>Engage</button>}
          </div>
        </article>
      </section>
    </>
  );
}

export function LeaderboardTab({ user }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.getLeaderboard()
      .then((result) => {
        if (active) setLeaders(result.leaderboard);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const currentRank = leaders.find((leader) => leader.id === user?.id)?.rank;

  return (
    <>
      <TabHeading
        eyebrow="CELEBRATING COMMUNITY SPIRIT"
        title="Community"
        accent="leaders"
        description="Rankings are based on points earned from daily social tasks."
      />
      <section className="leaderboard-card">
        <div className="leaderboard-heading">
          <span className="leaderboard-trophy"><Trophy size={25} /></span>
          <div>
            <h2>All-time leaderboard</h2>
            <p>{currentRank ? `You’re currently #${currentRank}. Keep connecting!` : 'Earn points to climb the leaderboard.'}</p>
          </div>
        </div>
        {error && <div className="error-banner" role="alert">{error}</div>}
        {loading ? (
          <div className="loading-card"><span className="loading-spinner" /> Loading leaderboard…</div>
        ) : leaders.length ? (
          <div className="leaderboard-list">
            {leaders.map((leader) => (
              <article className={`leaderboard-row${leader.id === user?.id ? ' leaderboard-row--you' : ''}`} key={leader.id}>
                <span className={`leader-rank${leader.rank <= 3 ? ` leader-rank--${leader.rank}` : ''}`}>{leader.rank}</span>
                <span className="avatar">{leader.displayName.trim().slice(0, 1).toUpperCase()}</span>
                <span className="leader-user">
                  <strong>{leader.displayName}{leader.id === user?.id ? ' (you)' : ''}</strong>
                  <small>@{leader.username}</small>
                </span>
                <span className="leader-points"><Sparkles size={15} /> {leader.points}</span>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state"><span className="empty-icon"><Trophy size={25} /></span><h3>No scores yet</h3><p>Complete a daily task to be the first on the leaderboard.</p></div>
        )}
      </section>
    </>
  );
}

export function ChatTab({ user, onRequireAuth }) {
  const [conversations, setConversations] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setConversations([]);
      return undefined;
    }
    let active = true;
    let firstLoad = true;
    const loadConversations = async () => {
      try {
        const result = await api.getConversations();
        if (!active) return;
        setConversations(result.conversations);
        setSelectedUser((current) => current || result.conversations[0]?.user || null);
        setError('');
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active && firstLoad) {
          setLoadingConversations(false);
          firstLoad = false;
        }
      }
    };
    setLoadingConversations(true);
    loadConversations();
    const timer = window.setInterval(loadConversations, 10000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user?.id]);

  useEffect(() => {
    const query = searchInput.trim();
    if (!user || query.length < 2) {
      setSearchResults([]);
      return undefined;
    }
    let active = true;
    const timer = window.setTimeout(() => {
      api.getChatUsers(query)
        .then((result) => {
          if (active) setSearchResults(result.users);
        })
        .catch((requestError) => {
          if (active) setError(requestError.message);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchInput, user?.id]);

  useEffect(() => {
    if (!user || !selectedUser) {
      setMessages([]);
      return undefined;
    }
    let active = true;
    setMessages([]);
    const loadMessages = async () => {
      try {
        const result = await api.getChatMessages(selectedUser.id);
        if (active) {
          setMessages(result.messages);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoadingMessages(false);
      }
    };
    setLoadingMessages(true);
    loadMessages();
    const timer = window.setInterval(loadMessages, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [selectedUser?.id, user?.id]);

  async function sendMessage(event) {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || !selectedUser) return;
    setSending(true);
    setError('');
    try {
      const result = await api.sendChatMessage(selectedUser.id, text);
      const savedMessage = result.message;
      setMessages((current) => [...current, savedMessage]);
      setMessageText('');
      setConversations((current) => [
        {
          user: selectedUser,
          latestMessage: {
            text: savedMessage.text,
            createdAt: savedMessage.createdAt,
            senderId: user.id,
          },
        },
        ...current.filter((conversation) => conversation.user.id !== selectedUser.id),
      ]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSending(false);
    }
  }

  if (!user) {
    return (
      <>
        <TabHeading eyebrow="PRIVATE CONVERSATIONS" title="Your" accent="chat" description="Catch up with people in your community." />
        <div className="chat-signin">
          <span className="empty-icon"><MessageCircle size={26} /></span>
          <h2>Sign in to use chat</h2>
          <p>Your conversations are private to your account.</p>
          <button className="primary-button" onClick={onRequireAuth}>Sign in <ArrowRight size={16} /></button>
        </div>
      </>
    );
  }

  return (
    <>
      <TabHeading eyebrow="PRIVATE CONVERSATIONS" title="Your" accent="chat" description="Catch up with people in your community." />
      <section className="chat-shell">
        <aside className="chat-sidebar">
          <label className="chat-search">
            <Search size={17} />
            <input
              aria-label="Search people to chat with"
              placeholder="Find someone…"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </label>
          {searchInput.trim().length >= 2 && (
            <div className="chat-section-label">PEOPLE</div>
          )}
          {searchResults.map((person) => (
            <button
              className={`chat-person${selectedUser?.id === person.id ? ' chat-person--active' : ''}`}
              key={person.id}
              onClick={() => {
                setSelectedUser(person);
                setSearchInput('');
                setSearchResults([]);
                setError('');
              }}
            >
              <span className="avatar">{person.displayName.trim().slice(0, 1).toUpperCase()}</span>
              <span><strong>{person.displayName}</strong><small>@{person.username}</small></span>
            </button>
          ))}
          <div className="chat-section-label">CONVERSATIONS</div>
          {loadingConversations && <div className="chat-sidebar-note">Loading conversations…</div>}
          {!loadingConversations && conversations.length === 0 && (
            <div className="chat-sidebar-note">No conversations yet. Search for a person to start one.</div>
          )}
          {conversations.map((conversation) => (
            <button
              className={`chat-person${selectedUser?.id === conversation.user.id ? ' chat-person--active' : ''}`}
              key={conversation.user.id}
              onClick={() => {
                setSelectedUser(conversation.user);
                setError('');
              }}
            >
              <span className="avatar">{conversation.user.displayName.trim().slice(0, 1).toUpperCase()}</span>
              <span className="chat-person-copy">
                <strong>{conversation.user.displayName}</strong>
                <small>{conversation.latestMessage.text}</small>
              </span>
            </button>
          ))}
          {searchInput.trim().length >= 2 && searchResults.length === 0 && (
            <div className="chat-sidebar-note">No people found for that search.</div>
          )}
        </aside>
        <section className="chat-conversation" aria-label="Conversation">
          {selectedUser ? (
            <>
              <header className="chat-conversation-header">
                <span className="avatar">{selectedUser.displayName.trim().slice(0, 1).toUpperCase()}</span>
                <span><strong>{selectedUser.displayName}</strong><small>@{selectedUser.username}</small></span>
              </header>
              <div className="chat-message-list" aria-live="polite">
                {loadingMessages && messages.length === 0 && <div className="loading-card"><span className="loading-spinner" /> Loading messages…</div>}
                {!loadingMessages && messages.length === 0 && (
                  <div className="chat-empty"><MessageCircle size={23} /><strong>Start the conversation</strong><span>Send a friendly hello to {selectedUser.displayName}.</span></div>
                )}
                {messages.map((message) => {
                  const sentByMe = String(message.senderId) === user.id;
                  return (
                    <div className={`chat-bubble-row${sentByMe ? ' chat-bubble-row--mine' : ''}`} key={message._id}>
                      <div className="chat-bubble">
                        <p>{message.text}</p>
                        <time>{formatMessageTime(message.createdAt)}</time>
                      </div>
                    </div>
                  );
                })}
              </div>
              {error && <p className="form-error chat-error" role="alert">{error}</p>}
              <form className="chat-compose" onSubmit={sendMessage}>
                <input
                  aria-label="Write a message"
                  maxLength="2000"
                  placeholder={`Message ${selectedUser.displayName}…`}
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                />
                <button className="primary-button" type="submit" disabled={sending || !messageText.trim()} aria-label="Send message">
                  <Send size={17} /> <span>{sending ? 'Sending…' : 'Send'}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="chat-empty chat-empty--welcome">
              <span className="empty-icon"><MessageCircle size={25} /></span>
              <strong>Your messages live here</strong>
              <span>Search for someone or choose a conversation to get started.</span>
            </div>
          )}
        </section>
      </section>
      {error && !selectedUser && <div className="error-banner" role="alert">{error}</div>}
    </>
  );
}

function formatMessageTime(value) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}
