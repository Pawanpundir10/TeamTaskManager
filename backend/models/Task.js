// models/Task.js
// Defines the Task schema for project tasks

const mongoose = require('mongoose');

// Define allowed task statuses as a constant for reuse
const TASK_STATUSES = ['Todo', 'In Progress', 'Done'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    // Which project this task belongs to
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Task must belong to a project'],
    },
    // Assigned user must be a member of the project (validated in controller)
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Task progress status
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: `Status must be one of: ${TASK_STATUSES.join(', ')}`,
      },
      default: 'Todo',
    },
    // Due date for the task
    dueDate: {
      type: Date,
      default: null,
    },
    // Who created the task (should always be the admin)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Indexes ────────────────────────────────────────────────────────────────────
// Faster queries when filtering tasks by project
taskSchema.index({ projectId: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ status: 1 });

// ─── Virtual ────────────────────────────────────────────────────────────────────
/**
 * Check if the task is overdue
 * Returns true if dueDate is in the past and status is not 'Done'
 */
taskSchema.virtual('isOverdue').get(function () {
  if (!this.dueDate || this.status === 'Done') return false;
  return new Date() > new Date(this.dueDate);
});

// Enable virtuals in JSON output
taskSchema.set('toJSON', { virtuals: true });
taskSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Task', taskSchema);
module.exports.TASK_STATUSES = TASK_STATUSES;
