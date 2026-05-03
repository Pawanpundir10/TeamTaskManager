# Team Task Manager

**A full-stack team task & project management platform built with the MERN stack.**

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure sign-up, login, and auto token refresh with access & refresh tokens
- 📊 **Personal Dashboard** — At-a-glance stats: total projects, tasks, completion rate, overdue alerts
- 📁 **Project Management** — Create projects, invite team members by email, and manage roles (Admin / Member)
- ✅ **Task Management** — Full CRUD for tasks with priorities, statuses, due dates, and assignees
- 👤 **User Profile** — View your profile details including name, email, and account ID
- 🛡️ **Role-Based Access Control (RBAC)** — Only project admins can delete projects or manage members
- ⚡ **Overdue Detection** — Automatically highlights overdue tasks across the dashboard
- 📱 **Fully Responsive** — Optimized for desktop, tablet, and mobile screens
- 🌑 **Dark Mode UI** — Premium dark theme with glassmorphism effects and smooth animations

---

## 🛠️ Tech Stack

### Backend

| Tech                  | Purpose                                  |
| --------------------- | ---------------------------------------- |
| **Node.js**           | Runtime environment                      |
| **Express 5**         | REST API framework                       |
| **MongoDB Atlas**     | Cloud database                           |
| **Mongoose**          | ODM for MongoDB                          |
| **JSON Web Tokens**   | Authentication (access + refresh tokens) |
| **bcryptjs**          | Password hashing                         |
| **express-validator** | Request input validation                 |

### Frontend

| Tech                | Purpose                             |
| ------------------- | ----------------------------------- |
| **React 19**        | UI framework                        |
| **React Router v6** | Client-side routing                 |
| **Tailwind CSS v3** | Utility-first styling               |
| **Axios**           | HTTP client with interceptors       |
| **react-hot-toast** | Toast notifications                 |
| **react-icons**     | Icon library                        |
| **Vite**            | Lightning-fast dev server & bundler |

---

## 📁 Project Structure

```
ethara-assignment/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handler logic
│   ├── middleware/      # Auth & error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   └── server.js        # Main app entry point
│
├── frontend/
│   └── src/
│       ├── assets/      # Static assets (logo, etc.)
│       ├── components/  # Reusable UI components
│       ├── context/     # React Context (Auth)
│       ├── hooks/       # Custom React hooks
│       ├── pages/       # Page-level components
│       ├── services/    # Axios API service layer
│       └── utils/       # Helper functions
│
└── package.json         # Root scripts for build & deploy
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- A [MongoDB Atlas](https://www.mongodb.com/atlas) account (free tier works great)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ethara-assignment.git
cd ethara-assignment
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_random_secret
JWT_REFRESH_SECRET=your_strong_random_refresh_secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
```

### 4. Run the Development Servers

Open **two separate terminals**:

```bash
# Terminal 1 — Backend (runs on http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend (runs on http://localhost:5173)
npm run dev:frontend
```

Then open your browser and navigate to **http://localhost:5173**.

---

## 🔌 API Endpoints

### Auth

| Method | Endpoint            | Description               |
| ------ | ------------------- | ------------------------- |
| `POST` | `/api/auth/signup`  | Register a new user       |
| `POST` | `/api/auth/login`   | Log in and receive tokens |
| `POST` | `/api/auth/logout`  | Invalidate refresh token  |
| `GET`  | `/api/auth/me`      | Get current user details  |
| `POST` | `/api/auth/refresh` | Refresh access token      |

### Projects

| Method   | Endpoint                            | Description                   |
| -------- | ----------------------------------- | ----------------------------- |
| `GET`    | `/api/projects`                     | Get all user's projects       |
| `POST`   | `/api/projects`                     | Create a new project          |
| `GET`    | `/api/projects/:id`                 | Get a single project          |
| `PUT`    | `/api/projects/:id`                 | Update a project              |
| `DELETE` | `/api/projects/:id`                 | Delete a project (Admin only) |
| `POST`   | `/api/projects/:id/members`         | Add a member by email         |
| `DELETE` | `/api/projects/:id/members/:userId` | Remove a member               |

### Tasks

| Method   | Endpoint                                 | Description                |
| -------- | ---------------------------------------- | -------------------------- |
| `GET`    | `/api/projects/:projectId/tasks`         | Get all tasks in a project |
| `POST`   | `/api/projects/:projectId/tasks`         | Create a new task          |
| `PUT`    | `/api/projects/:projectId/tasks/:taskId` | Update a task              |
| `DELETE` | `/api/projects/:projectId/tasks/:taskId` | Delete a task              |

### Dashboard

| Method | Endpoint         | Description                                 |
| ------ | ---------------- | ------------------------------------------- |
| `GET`  | `/api/dashboard` | Get aggregated stats for the logged-in user |

---

## ☁️ Deployment (Railway — Single URL)

This project is configured to serve the frontend from the Express backend in production, meaning you only need **one Railway service** for the entire app.

1. **Push your code to GitHub**
2. Go to [Railway.app](https://railway.app) → **New Project** → **Deploy from GitHub Repo**
3. Select your repository
4. Go to the **Variables** tab and add all your backend `.env` variables, including:
   - `NODE_ENV=production` ← **Required!**
5. Railway auto-detects the `build` and `start` scripts and deploys automatically
6. Go to **Settings → Networking → Generate Domain** for your public URL

> Railway will run `npm run build` (installs deps + builds React) then `npm start` (runs Express which serves the built frontend).

---

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/AmazingFeature`
3. Commit your changes: `git commit -m 'Add some AmazingFeature'`
4. Push to the branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---
