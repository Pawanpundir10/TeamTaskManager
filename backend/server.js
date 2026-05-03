// server.js
// Main entry point — sets up Express app, middleware, routes, and DB connection

require('dotenv').config(); // Load .env variables first

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Import dashboard controller separately (not nested under project)
const { getDashboard } = require('./controllers/taskController');
const { verifyToken } = require('./middleware/auth');

// Import global error handler
const { errorHandler } = require('./middleware/errorHandler');

// ─── Initialize Express App ─────────────────────────────────────────────────────
const app = express();

// ─── Connect to MongoDB ─────────────────────────────────────────────────────────
connectDB();

// ─── Global Middleware ──────────────────────────────────────────────────────────

// Enable CORS for frontend requests — allows any localhost port (Vite may pick 5173, 5174, etc.)
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. Postman, mobile apps)
    if (!origin) return callback(null, true);
    // Allow any localhost origin
    if (/^http:\/\/localhost:\d+$/.test(origin)) return callback(null, true);
    // Allow explicit FRONTEND_URL if set
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// HTTP request logger (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── API Routes ─────────────────────────────────────────────────────────────────

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TaskManager API is running ✅',
    timestamp: new Date().toISOString(),
  });
});

// Auth routes: /api/auth/signup, /api/auth/login, etc.
app.use('/api/auth', authRoutes);

// Project routes: /api/projects
app.use('/api/projects', projectRoutes);

// Task routes (nested under projects): /api/projects/:projectId/tasks
// mergeParams: true is set in taskRoutes.js to access :projectId
app.use('/api/projects/:projectId/tasks', taskRoutes);

// Dashboard route: /api/dashboard
app.get('/api/dashboard', verifyToken, getDashboard);

// ─── Serve Frontend (Production Only) ───────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static(path.join(__dirname, '../frontend/dist')));

  // Any non-API route hits this, so React Router can handle the UI routing
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api')) return next();
    res.sendFile(path.resolve(__dirname, '../frontend', 'dist', 'index.html'));
  });
} else {
  app.get('/', (req, res) => res.send('API is running in development mode...'));
}

// ─── 404 Handler ────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ─── Global Error Handler (must be last) ────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT} in ${process.env.NODE_ENV} mode`);
});

module.exports = app; // Export for testing
