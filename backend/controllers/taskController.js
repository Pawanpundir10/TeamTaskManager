// controllers/taskController.js
// Handles task CRUD — admin creates/deletes, members can update status

const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');

/**
 * GET /api/projects/:projectId/tasks
 * Get all tasks for a project (admin or member)
 * Supports: ?status=Todo|In Progress|Done, ?search=keyword, ?page=1&limit=10
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, search, assignedTo, page = 1, limit = 50 } = req.query;
    const projectId = req.params.projectId;

    // Build filter query
    const filter = { projectId };

    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: { tasks },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/projects/:projectId/tasks/:taskId
 * Get a single task (admin or member)
 */
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.taskId,
      projectId: req.params.projectId,
    })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.status(200).json({
      success: true,
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/projects/:projectId/tasks
 * Create a new task (admin only)
 * Validates that assignedTo user belongs to the project
 */
const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { title, description, assignedTo, status, dueDate } = req.body;
    const projectId = req.params.projectId;
    const project = req.project; // Attached by requireAdmin

    // Validate that assignedTo user is a member or admin of the project
    if (assignedTo) {
      const isParticipant = project.isMember(assignedTo);
      if (!isParticipant) {
        return res.status(400).json({
          success: false,
          message: 'Assigned user must be a member of this project.',
        });
      }
    }

    const task = await Task.create({
      title,
      description,
      projectId,
      assignedTo: assignedTo || null,
      status: status || 'Todo',
      dueDate: dueDate || null,
      createdBy: req.user._id,
    });

    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/projects/:projectId/tasks/:taskId
 * Update a task:
 *   - Admin can update all fields
 *   - Members can ONLY update the status field
 */
const updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const task = await Task.findOne({
      _id: req.params.taskId,
      projectId: req.params.projectId,
    });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const project = req.project; // Attached by requireMember
    const isAdmin = project.isAdmin(req.user._id);

    if (isAdmin) {
      // Admin can update all fields
      const { title, description, assignedTo, status, dueDate } = req.body;

      // Validate assignedTo if provided
      if (assignedTo && !project.isMember(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: 'Assigned user must be a member of this project.',
        });
      }

      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
      if (status !== undefined) task.status = status;
      if (dueDate !== undefined) task.dueDate = dueDate || null;
    } else {
      // Member can ONLY update status
      const { status } = req.body;

      if (!status) {
        return res.status(403).json({
          success: false,
          message: 'Members can only update the task status.',
        });
      }

      // Validate the status value
      const validStatuses = ['Todo', 'In Progress', 'Done'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Status must be one of: ${validStatuses.join(', ')}`,
        });
      }

      task.status = status;
    }

    await task.save();
    await task.populate('assignedTo', 'name email avatar');
    await task.populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/projects/:projectId/tasks/:taskId
 * Delete a task (admin only)
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.taskId,
      projectId: req.params.projectId,
    });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard
 * Get dashboard data for the current user:
 * all their projects + task stats + overdue tasks
 */
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Get all projects user is part of
    const projects = await Project.find({
      $or: [{ admin: userId }, { members: userId }],
    })
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ createdAt: -1 });

    const projectIds = projects.map((p) => p._id);

    // Get task stats across all projects user is part of
    const [totalTasks, completedTasks, inProgressTasks, todoTasks, overdueTasks] =
      await Promise.all([
        Task.countDocuments({ projectId: { $in: projectIds } }),
        Task.countDocuments({ projectId: { $in: projectIds }, status: 'Done' }),
        Task.countDocuments({ projectId: { $in: projectIds }, status: 'In Progress' }),
        Task.countDocuments({ projectId: { $in: projectIds }, status: 'Todo' }),
        Task.countDocuments({
          projectId: { $in: projectIds },
          dueDate: { $lt: now },
          status: { $ne: 'Done' },
        }),
      ]);

    // Get overdue tasks (with details) — tasks the user is assigned to
    const overdueTasksList = await Task.find({
      projectId: { $in: projectIds },
      dueDate: { $lt: now },
      status: { $ne: 'Done' },
    })
      .populate('assignedTo', 'name email')
      .populate('projectId', 'name')
      .sort({ dueDate: 1 })
      .limit(10);

    // Get recent tasks assigned to current user
    const myTasks = await Task.find({
      assignedTo: userId,
      projectId: { $in: projectIds },
    })
      .populate('projectId', 'name')
      .sort({ dueDate: 1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        projects,
        stats: {
          totalProjects: projects.length,
          totalTasks,
          completedTasks,
          inProgressTasks,
          todoTasks,
          overdueTasks,
          completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
        overdueTasksList,
        myTasks,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getDashboard };
