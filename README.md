# Social Feed

A responsive mini social app inspired by the TaskPlanet Social page. The React frontend and Express API are in separate folders. MongoDB stores accounts, posts, and direct messages; daily task progress and points are saved on each account.

## Features

- Email/password signup and login with hashed passwords and signed sessions
- Public, searchable feed with recent, most-liked, and most-commented sorting
- Text-only, image-only, or combined posts (JPG, PNG, WEBP, and GIF; up to 4 MB)
- Likes and comments saved with the participating users' usernames
- Instant updates for likes and comments, plus paginated feed loading
- Working Home, Tasks, Social, Leaderboard, and Chat tabs
- Daily task progress and points for the first post and up to 15 likes/comments
- All-time leaderboard based on earned points
- Private one-to-one messages saved between accounts
- Responsive layout, light/dark theme toggle, and accessible sign-in dialog

## Run locally

Requirements: Node.js 20+ and a MongoDB connection string.

1. Configure the API:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

   Set `MONGODB_URI` and replace `JWT_SECRET` in `backend/.env`.
   If the backend reports `querySrv ECONNREFUSED`, set `MONGODB_DNS_SERVERS` to the DNS server IP used by your computer. Leave it unset if Atlas connects normally.

2. Start the API:

   ```powershell
   npm install
   npm run dev
   ```

3. In another terminal, configure and start the frontend:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

The app runs at `http://localhost:5173`; local frontend API requests are proxied to `http://127.0.0.1:5000` by Vite. The API health check is at `http://localhost:5000/api/health`.

## Deployment

- Deploy `backend/` as a Node service on Render. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (the deployed frontend origin), and `PORT` if your host requires it.
- Deploy `frontend/` on Vercel or Netlify. Set `VITE_API_URL` to the deployed API URL plus `/api` (for example, `https://your-api.onrender.com/api`).
- Add the hosted frontend origin to `CLIENT_URL`; comma-separate origins if needed.

No seed accounts or sample posts are required: create an account and share the first post from the UI.
