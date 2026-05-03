// routes/authRoutes.js
// Auth route definitions with input validation

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { signup, login, refreshToken, logout, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// ─── Validation Rules ────────────────────────────────────────────────────────────

const signupValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address'),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ─── Routes ──────────────────────────────────────────────────────────────────────

// POST /api/auth/signup — Register new user
router.post('/signup', signupValidation, signup);

// POST /api/auth/login — Login user
router.post('/login', loginValidation, login);

// POST /api/auth/refresh — Refresh access token
router.post('/refresh', refreshToken);

// POST /api/auth/logout — Logout (protected)
router.post('/logout', verifyToken, logout);

// GET /api/auth/me — Get current user (protected)
router.get('/me', verifyToken, getMe);

module.exports = router;
