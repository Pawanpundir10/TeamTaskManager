// models/Project.js
// Defines the Project schema — enforces one admin per project at DB level

const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      minlength: [3, 'Project name must be at least 3 characters'],
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    // ONE admin per project — enforced at schema & logic level
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project must have an admin'],
    },
    // Array of member user references (admin is NOT in members array)
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Virtual ────────────────────────────────────────────────────────────────────
// Get all participants (admin + members combined)
projectSchema.virtual('allParticipants').get(function () {
  return [this.admin, ...this.members];
});

// ─── Instance Methods ───────────────────────────────────────────────────────────

/**
 * Check if a user is the admin of this project
 * @param {string} userId
 */
projectSchema.methods.isAdmin = function (userId) {
  return this.admin.toString() === userId.toString();
};

/**
 * Check if a user is a member (or admin) of this project
 * @param {string} userId
 */
projectSchema.methods.isMember = function (userId) {
  const userIdStr = userId.toString();
  return (
    this.admin.toString() === userIdStr ||
    this.members.some((m) => m.toString() === userIdStr)
  );
};

module.exports = mongoose.model('Project', projectSchema);
