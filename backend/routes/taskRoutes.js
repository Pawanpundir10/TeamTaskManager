// routes/taskRoutes.js
// Task route definitions — admin creates/deletes, members update status

const express = require('express');
const { body } = require('express-validator');
const router = express.Router({ mergeParams: true }); // mergeParams to access :projectId

const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

const { verifyToken } = require('../middleware/auth');
const { requireAdmin, requireMember } = require('../middleware/rbac');

// ─── Validation Rules ────────────────────────────────────────────────────────────

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required')
    .isLength({ min: 3, max: 150 }).withMessage('Title must be 3-150 characters'),

  body('description')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),

  body('status')
    .optional({ checkFalsy: true })
    .isIn(['Todo', 'In Progress', 'Done'])
    .withMessage('Status must be Todo, In Progress, or Done'),

  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('Due date must be a valid date'),

  body('assignedTo')
    .optional({ checkFalsy: true })
    .isMongoId().withMessage('assignedTo must be a valid user ID'),
];

const updateTaskValidation = [
  body('title')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ min: 3, max: 150 }).withMessage('Title must be 3-150 characters'),

  body('status')
    .optional({ checkFalsy: true })
    .isIn(['Todo', 'In Progress', 'Done'])
    .withMessage('Status must be Todo, In Progress, or Done'),

  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('Due date must be a valid date'),
];

// ─── Routes ──────────────────────────────────────────────────────────────────────

// All task routes require authentication
router.use(verifyToken);

// GET /api/projects/:projectId/tasks — Get all tasks (member+)
// Supports query: ?status=, ?search=, ?assignedTo=, ?page=, ?limit=
router.get('/', requireMember, getTasks);

// GET /api/projects/:projectId/tasks/:taskId — Get single task (member+)
router.get('/:taskId', requireMember, getTask);

// POST /api/projects/:projectId/tasks — Create task (admin only)
router.post('/', requireAdmin, createTaskValidation, createTask);

// PUT /api/projects/:projectId/tasks/:taskId — Update task
// Admin: all fields | Member: status only (enforced in controller)
router.put('/:taskId', requireMember, updateTaskValidation, updateTask);

// DELETE /api/projects/:projectId/tasks/:taskId — Delete task (admin only)
router.delete('/:taskId', requireAdmin, deleteTask);

module.exports = router;
