// middleware/rbac.js
// Role-Based Access Control middleware
// Checks if the authenticated user has the required role for a project

const Project = require('../models/Project');

/**
 * Middleware: requireAdmin
 * Ensures the authenticated user is the ADMIN of the specified project.
 * Requires req.params.projectId or req.body.projectId to be set.
 * 
 * Usage: router.delete('/projects/:projectId', verifyToken, requireAdmin, controller)
 */
const requireAdmin = async (req, res, next) => {
  try {
    // Get projectId from route params or body
    const projectId = req.params.projectId || req.body.projectId;

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required.',
      });
    }

    // Find the project
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    // Check if current user is the admin
    if (!project.isAdmin(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only the project admin can perform this action.',
      });
    }

    // Attach project to request for downstream use (avoid double DB lookup)
    req.project = project;
    next();
  } catch (error) {
    console.error('RBAC middleware error:', error);
    res.status(500).json({ success: false, message: 'Server error during authorization.' });
  }
};

/**
 * Middleware: requireMember
 * Ensures the authenticated user is AT LEAST a member (includes admin) of the project.
 * 
 * Usage: router.get('/projects/:projectId', verifyToken, requireMember, controller)
 */
const requireMember = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.body.projectId;

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: 'Project ID is required.',
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    // Check if user is any participant (admin or member)
    if (!project.isMember(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You are not a member of this project.',
      });
    }

    // Attach project to request
    req.project = project;
    next();
  } catch (error) {
    console.error('RBAC middleware error:', error);
    res.status(500).json({ success: false, message: 'Server error during authorization.' });
  }
};

module.exports = { requireAdmin, requireMember };
