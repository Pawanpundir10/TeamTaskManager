// controllers/projectController.js
// Handles all project CRUD operations and member management

const { validationResult } = require('express-validator');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

/**
 * GET /api/projects
 * Get all projects where the authenticated user is admin or member
 */
const getProjects = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Find projects where user is either admin or in members array
    const projects = await Project.find({
      $or: [{ admin: userId }, { members: userId }],
    })
      .populate('admin', 'name email avatar')        // Populate admin details
      .populate('members', 'name email avatar')      // Populate members details
      .sort({ createdAt: -1 });                      // Newest first

    res.status(200).json({
      success: true,
      count: projects.length,
      data: { projects },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/projects/:projectId
 * Get a single project's details (must be admin or member)
 */
const getProject = async (req, res, next) => {
  try {
    // req.project is already attached by requireMember middleware
    const project = await Project.findById(req.params.projectId)
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar');

    res.status(200).json({
      success: true,
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/projects
 * Create a new project — creator becomes admin automatically
 */
const createProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { name, description } = req.body;

    // Creator is automatically the admin — enforced here
    const project = await Project.create({
      name,
      description,
      admin: req.user._id, // current user becomes admin
      members: [],          // starts with no members
    });

    await project.populate('admin', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Project created successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/projects/:projectId
 * Update project name/description (admin only)
 */
const updateProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { name, description } = req.body;

    // req.project attached by requireAdmin middleware (already verified admin)
    const project = await Project.findByIdAndUpdate(
      req.params.projectId,
      { name, description },
      { new: true, runValidators: true }
    )
      .populate('admin', 'name email avatar')
      .populate('members', 'name email avatar');

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/projects/:projectId
 * Delete a project and all its tasks (admin only)
 */
const deleteProject = async (req, res, next) => {
  try {
    // Delete all tasks belonging to this project first
    await Task.deleteMany({ projectId: req.params.projectId });

    // Delete the project
    await Project.findByIdAndDelete(req.params.projectId);

    res.status(200).json({
      success: true,
      message: 'Project and all its tasks deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/projects/:projectId/members
 * Add a member to the project (admin only)
 * Body: { email: string }
 */
const addMember = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    // Find user by email
    const userToAdd = await User.findOne({ email: email.toLowerCase() });
    if (!userToAdd) {
      return res.status(404).json({ success: false, message: 'No user found with this email.' });
    }

    const project = req.project; // Attached by requireAdmin

    // Prevent adding the admin as a member
    if (project.isAdmin(userToAdd._id)) {
      return res.status(400).json({
        success: false,
        message: 'This user is already the admin of this project.',
      });
    }

    // Prevent duplicate members
    if (project.members.some((m) => m.toString() === userToAdd._id.toString())) {
      return res.status(400).json({
        success: false,
        message: 'This user is already a member of this project.',
      });
    }

    // Add user to members array
    project.members.push(userToAdd._id);
    await project.save();

    await project.populate('admin', 'name email avatar');
    await project.populate('members', 'name email avatar');

    res.status(200).json({
      success: true,
      message: `${userToAdd.name} has been added to the project.`,
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/projects/:projectId/members/:userId
 * Remove a member from the project (admin only)
 */
const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const project = req.project; // Attached by requireAdmin

    // Prevent removing the admin
    if (project.isAdmin(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove the admin from the project.',
      });
    }

    // Check if user is actually a member
    const memberIndex = project.members.findIndex((m) => m.toString() === userId);
    if (memberIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'This user is not a member of the project.',
      });
    }

    // Remove member
    project.members.splice(memberIndex, 1);
    await project.save();

    // Unassign tasks assigned to the removed member
    await Task.updateMany(
      { projectId: project._id, assignedTo: userId },
      { assignedTo: null }
    );

    await project.populate('admin', 'name email avatar');
    await project.populate('members', 'name email avatar');

    res.status(200).json({
      success: true,
      message: 'Member removed from project. Their tasks have been unassigned.',
      data: { project },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/projects/:projectId/stats
 * Get project statistics (admin or member)
 */
const getProjectStats = async (req, res, next) => {
  try {
    const projectId = req.params.projectId;
    const now = new Date();

    const [totalTasks, completedTasks, inProgressTasks, todoTasks, overdueTasks] =
      await Promise.all([
        Task.countDocuments({ projectId }),
        Task.countDocuments({ projectId, status: 'Done' }),
        Task.countDocuments({ projectId, status: 'In Progress' }),
        Task.countDocuments({ projectId, status: 'Todo' }),
        Task.countDocuments({
          projectId,
          dueDate: { $lt: now },
          status: { $ne: 'Done' },
        }),
      ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalTasks,
          completedTasks,
          inProgressTasks,
          todoTasks,
          overdueTasks,
          completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getProjectStats,
};
