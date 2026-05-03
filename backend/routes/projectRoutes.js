// routes/projectRoutes.js
// Project route definitions — enforces RBAC via middleware

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getProjectStats,
} = require('../controllers/projectController');

const { verifyToken } = require('../middleware/auth');
const { requireAdmin, requireMember } = require('../middleware/rbac');

// ─── Validation Rules ────────────────────────────────────────────────────────────

const projectValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Project name is required')
    .isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),

  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
];

// ─── Routes ──────────────────────────────────────────────────────────────────────

// All project routes require authentication
router.use(verifyToken);

// GET /api/projects — Get all projects for current user
router.get('/', getProjects);

// POST /api/projects — Create new project (any authenticated user)
router.post('/', projectValidation, createProject);

// GET /api/projects/:projectId — Get project details (member+)
router.get('/:projectId', requireMember, getProject);

// PUT /api/projects/:projectId — Update project (admin only)
router.put('/:projectId', requireAdmin, projectValidation, updateProject);

// DELETE /api/projects/:projectId — Delete project (admin only)
router.delete('/:projectId', requireAdmin, deleteProject);

// ─── Member Management ─────────────────────────────────────────────────────────

// POST /api/projects/:projectId/members — Add member (admin only)
router.post('/:projectId/members', requireAdmin, addMember);

// DELETE /api/projects/:projectId/members/:userId — Remove member (admin only)
router.delete('/:projectId/members/:userId', requireAdmin, removeMember);

// GET /api/projects/:projectId/stats — Get project stats (member+)
router.get('/:projectId/stats', requireMember, getProjectStats);

module.exports = router;
