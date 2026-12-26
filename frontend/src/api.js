const API_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'social-feed-token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(`Unable to reach the API at ${API_URL}. Check the API URL and confirm the backend is running.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(response.ok
      ? 'The server returned an invalid response.'
      : `The request failed with status ${response.status}.`);
  }

  if (!response.ok) {
    throw new Error(payload.message || 'Something went wrong. Please try again.');
  }
  return payload;
}

export const api = {
  getMe: () => request('/auth/me'),
  authenticate: (mode, values) =>
    request(`/auth/${mode}`, {
      method: 'POST',
      body: JSON.stringify(values),
    }),
  getPosts: (params, signal) =>
    request(`/posts?${new URLSearchParams(params)}`, { signal }),
  createPost: (values) =>
    request('/posts', { method: 'POST', body: JSON.stringify(values) }),
  toggleLike: (id) => request(`/posts/${id}/like`, { method: 'POST' }),
  addComment: (id, text) =>
    request(`/posts/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
  getLeaderboard: () => request('/leaderboard'),
  getChatUsers: (query) =>
    request(`/chat/users?${new URLSearchParams({ q: query })}`),
  getConversations: () => request('/chat/conversations'),
  getChatMessages: (userId) => request(`/chat/${encodeURIComponent(userId)}/messages`),
  sendChatMessage: (userId, text) =>
    request(`/chat/${encodeURIComponent(userId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),
};
