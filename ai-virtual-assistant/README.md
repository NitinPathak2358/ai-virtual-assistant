# AI Virtual Assistant — MERN Stack

A full-stack ChatGPT-style AI assistant built with MongoDB, Express, React, and Node.js, featuring JWT authentication, persistent chat history, and pluggable AI providers (OpenAI or Gemini).

## Features

1. User registration and login with JWT authentication
2. ChatGPT-style chat interface with markdown rendering
3. AI response generation (OpenAI GPT or Google Gemini, switchable via env var)
4. Chat history stored per-user in MongoDB, with multiple conversations
5. User profile management (name, bio, password change)
6. Dark/light mode with system-preference detection and persistence
7. Fully responsive design (mobile sidebar drawer, desktop split view)
8. Loading animations (auth check, typing indicator while AI responds)
9. Protected routes (frontend route guards + backend JWT middleware)
10. Centralized error handling (backend middleware + frontend alerts)

## Folder Structure

```
ai-virtual-assistant/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── aiService.js       # OpenAI/Gemini abstraction
│   ├── models/
│   │   ├── User.js            # User schema (bcrypt hashing, JWT signing)
│   │   └── Chat.js            # Chat schema (embedded messages array)
│   ├── controllers/
│   │   ├── authController.js  # register, login, getMe
│   │   ├── userController.js  # profile, password, theme
│   │   └── chatController.js  # CRUD chats + sendMessage (AI call)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── chatRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT verification (protect)
│   │   ├── errorMiddleware.js # notFound + global error handler
│   │   └── asyncHandler.js    # wraps async route handlers
│   ├── server.js              # Express app entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.jsx
    │   │   ├── MessageBubble.jsx
    │   │   ├── ChatInput.jsx
    │   │   ├── TypingIndicator.jsx
    │   │   ├── ThemeToggle.jsx
    │   │   ├── ErrorAlert.jsx
    │   │   ├── LoadingScreen.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx    # login/register/logout, current user
    │   │   ├── ChatContext.jsx    # chats list, active chat, send message
    │   │   └── ThemeContext.jsx   # dark/light mode
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── ChatPage.jsx
    │   │   └── Profile.jsx
    │   ├── utils/
    │   │   └── api.js             # axios instance + JWT interceptor
    │   ├── App.jsx                # routes
    │   ├── main.jsx                # root render
    │   └── index.css
    ├── tailwind.config.js
    ├── package.json
    └── .env.example
```

## Tech Stack

| Layer          | Technology                                  |
|----------------|----------------------------------------------|
| Frontend       | React 18, React Router 6, Tailwind CSS, Axios |
| Backend        | Node.js, Express 4                          |
| Database       | MongoDB + Mongoose                          |
| Authentication | JWT (jsonwebtoken) + bcryptjs                |
| AI             | OpenAI API (`openai` SDK) or Gemini API (`@google/generative-ai`) |

## Installation

### Prerequisites
- Node.js 18+
- MongoDB (local install or a free MongoDB Atlas cluster)
- An OpenAI API key **or** a Gemini API key

### 1. Clone / extract the project

```bash
cd ai-virtual-assistant
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your real values (see below)
npm run dev          # starts on http://localhost:5000 with nodemon
```

### 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# edit .env if your backend runs on a different URL
npm run dev           # starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser. Register a new account, then start chatting.

## Environment Variables

### Backend (`backend/.env`)

| Variable          | Description                                              | Example                                      |
|-------------------|------------------------------------------------------------|-----------------------------------------------|
| `PORT`            | Port the Express server listens on                        | `5000`                                       |
| `NODE_ENV`        | `development` or `production`                              | `development`                                |
| `CLIENT_URL`      | Frontend origin, used for CORS                              | `http://localhost:5173`                      |
| `MONGO_URI`       | MongoDB connection string                                   | `mongodb://127.0.0.1:27017/ai-virtual-assistant` |
| `JWT_SECRET`      | Long random string used to sign JWTs                        | `a_long_random_secret`                       |
| `JWT_EXPIRE`      | Token lifetime                                               | `7d`                                          |
| `AI_PROVIDER`     | `openai` or `gemini`                                         | `gemini`                                     |
| `OPENAI_API_KEY`  | Required if `AI_PROVIDER=openai`                              | `sk-...`                                     |
| `OPENAI_MODEL`    | OpenAI model name                                             | `gpt-4o-mini`                                |
| `GEMINI_API_KEY`  | Required if `AI_PROVIDER=gemini`                              | `AIza...`                                    |
| `GEMINI_MODEL`    | Gemini model name                                             | `gemini-1.5-flash`                           |

### Frontend (`frontend/.env`)

| Variable        | Description               | Example                         |
|-----------------|----------------------------|----------------------------------|
| `VITE_API_URL`  | Base URL of the backend API | `http://localhost:5000/api`     |

## API Routes

### Auth — `/api/auth`
| Method | Route        | Access  | Description                  |
|--------|--------------|---------|-------------------------------|
| POST   | `/register`  | Public  | Create a new user account     |
| POST   | `/login`     | Public  | Authenticate and receive a JWT|
| GET    | `/me`        | Private | Get the current logged-in user|

### Users — `/api/users`
| Method | Route        | Access  | Description                       |
|--------|--------------|---------|-------------------------------------|
| PUT    | `/profile`   | Private | Update name / bio / avatar          |
| PUT    | `/password`  | Private | Change password                     |
| PUT    | `/theme`     | Private | Persist theme preference server-side|

### Chats — `/api/chats`
| Method | Route                | Access  | Description                          |
|--------|----------------------|---------|----------------------------------------|
| GET    | `/`                  | Private | List all chats for the logged-in user  |
| POST   | `/`                  | Private | Create a new empty chat                |
| GET    | `/:id`               | Private | Get a single chat with full messages   |
| PUT    | `/:id`               | Private | Rename a chat                          |
| DELETE | `/:id`               | Private | Delete a chat                          |
| POST   | `/:id/messages`      | Private | Send a message, get AI reply           |

All private routes require an `Authorization: Bearer <token>` header.

## MongoDB Schema

**User**
```js
{
  name: String,
  email: String (unique),
  password: String (hashed, select: false),
  avatar: String,
  bio: String,
  theme: 'light' | 'dark',
  timestamps: true
}
```

**Chat**
```js
{
  user: ObjectId (ref: User),
  title: String,
  messages: [
    { role: 'user' | 'assistant', content: String, createdAt: Date }
  ],
  timestamps: true
}
```

## Switching AI Providers

The backend abstracts AI calls in `backend/config/aiService.js`. Set `AI_PROVIDER=openai` or `AI_PROVIDER=gemini` in `backend/.env` and supply the matching API key — no other code changes needed.

## Deployment Guide

### Option A: Render / Railway (backend) + Vercel / Netlify (frontend)

**Backend (Render or Railway):**
1. Push the `backend/` folder to a GitHub repo.
2. Create a new Web Service, pointing to that repo/folder.
3. Build command: `npm install` — Start command: `npm start`.
4. Add all backend environment variables in the dashboard (use your MongoDB Atlas URI for `MONGO_URI`, and set `CLIENT_URL` to your deployed frontend URL).
5. Deploy. Note the resulting backend URL (e.g. `https://your-app.onrender.com`).

**Database (MongoDB Atlas):**
1. Create a free cluster at MongoDB Atlas.
2. Add a database user and whitelist `0.0.0.0/0` (or your deployment platform's IPs).
3. Copy the connection string into `MONGO_URI`.

**Frontend (Vercel or Netlify):**
1. Push the `frontend/` folder to a GitHub repo (or same repo, different root).
2. Set the build command `npm run build`, output directory `dist`.
3. Add environment variable `VITE_API_URL=https://your-backend-url/api`.
4. Deploy.

**Final step:** update `CLIENT_URL` in the backend's environment variables to match your deployed frontend URL exactly (for CORS), then redeploy the backend.

### Option B: Single VPS (e.g. DigitalOcean, EC2)

1. Install Node.js, MongoDB (or use Atlas), and a process manager like PM2.
2. Clone the repo, run `npm install` in both `backend/` and `frontend/`.
3. Build the frontend: `cd frontend && npm run build` — this outputs static files to `frontend/dist`.
4. Serve `frontend/dist` via Nginx, and reverse-proxy `/api` requests to the Node process (running via `pm2 start server.js` inside `backend/`).
5. Use Certbot for HTTPS.

### Production checklist
- Use a strong, unique `JWT_SECRET`.
- Set `NODE_ENV=production` on the backend.
- Restrict MongoDB Atlas network access where possible.
- Never commit `.env` files — only `.env.example`.
- Consider lowering the rate limiter window/max in `server.js` if you expect abuse.

## Notes

- Chat messages are stored as an embedded array within each `Chat` document for simplicity. For very high-volume use cases, consider a separate `messages` collection referencing `chatId`.
- The frontend's `ChatContext` does an optimistic UI update (shows the user's message instantly) and updates the message list once the AI replies.
- Markdown in AI responses is rendered via `react-markdown` with `@tailwindcss/typography` for styling.
