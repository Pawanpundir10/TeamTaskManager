import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  FiArrowLeft, FiUserPlus, FiSearch, FiFilter, 
  FiClock, FiCircle, FiX, FiTrash2, FiShield, FiUser
} from 'react-icons/fi';
import { AddTaskIcon, CalendarIcon, CompletedIcon, TeamIcon } from '../components/CustomIcons';
import { projectService, taskService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Modal, Badge, Avatar, EmptyState } from '../components';
import Navbar from '../components/Navbar';
import { formatDate, isOverdue, getErrorMessage } from '../utils/helpers';

const TaskCard = ({ task, isAdmin, onDelete, onStatusChange, members, admin }) => {
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div className={`group bg-gray-900 border rounded-xl p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 ${
      overdue 
        ? 'border-red-500/30 hover:border-red-500 hover:shadow-red-500/10' 
        : 'border-gray-800 hover:border-indigo-500/50 hover:shadow-indigo-500/10'
    }`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-100 text-sm leading-tight break-words">
            {task.title}
          </p>
          {task.description && (
            <p className="mt-1.5 text-gray-500 text-xs leading-relaxed line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
        <Badge status={task.status} />
      </div>

      <div className="mt-4 pt-3 border-t border-gray-800/50 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {task.assignedTo ? (
              <div className="flex items-center gap-1.5 bg-black/20 pr-2 rounded-full border border-white/5">
                <Avatar name={task.assignedTo.name} size={20} />
                <span className="text-gray-400 text-[11px] font-medium truncate max-w-[80px]">
                  {task.assignedTo.name}
                </span>
              </div>
            ) : (
              <span className="text-gray-600 text-[11px] font-medium italic border border-dashed border-gray-700 px-2 py-0.5 rounded-full">
                Unassigned
              </span>
            )}
            
            {task.dueDate && (
              <span className={`text-[11px] font-semibold flex items-center gap-1 px-1.5 py-0.5 rounded-md ${
                overdue ? 'text-red-400 bg-red-400/10' : 'text-gray-500 bg-black/20 border border-white/5'
              }`}>
                {overdue ? '⚠️' : <CalendarIcon className="w-3 h-3" />} 
                {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="relative inline-block w-full max-w-[120px]">
            <select
              value={task.status}
              onChange={(e) => onStatusChange(task._id, e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="appearance-none w-full bg-black/40 border border-gray-800 text-gray-300 text-xs rounded-lg pl-3 pr-8 py-1.5 cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500 hover:bg-black/60 transition-colors font-medium"
            >
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>

          {isAdmin && (
            <button
              onClick={() => onDelete(task._id)}
              className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors focus:outline-none"
              title="Delete task"
            >
              <FiTrash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const ProjectDetailPage = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [showAddMember, setShowAddMember] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  
  const [memberEmail, setMemberEmail] = useState('');
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', status: 'Todo', dueDate: '' });
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = project?.admin?._id === user?._id;

  const fetchAll = useCallback(async () => {
    try {
      const [projRes, taskRes] = await Promise.all([
        projectService.getOne(projectId),
        taskService.getAll(projectId, { search, status: statusFilter }),
      ]);
      setProject(projRes.data.data.project);
      setTasks(taskRes.data.data.tasks);
    } catch (err) {
      toast.error(getErrorMessage(err));
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  }, [projectId, search, statusFilter, navigate]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAll(); 
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [fetchAll, search, statusFilter]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await projectService.addMember(projectId, memberEmail);
      setProject(res.data.data.project);
      setMemberEmail('');
      setShowAddMember(false);
      toast.success('Member added!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally { setSubmitting(false); }
  };

  const handleRemoveMember = async (memberId, name) => {
    if (!window.confirm(`Remove ${name} from this project?`)) return;
    try {
      const res = await projectService.removeMember(projectId, memberId);
      setProject(res.data.data.project);
      toast.success('Member removed.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: taskForm.title,
        description: taskForm.description,
        assignedTo: taskForm.assignedTo || undefined,
        status: taskForm.status,
        dueDate: taskForm.dueDate || undefined,
      };
      const res = await taskService.create(projectId, payload);
      await fetchAll(); 
      setTaskForm({ title: '', description: '', assignedTo: '', status: 'Todo', dueDate: '' });
      setShowCreateTask(false);
      toast.success('Task created!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally { setSubmitting(false); }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskService.delete(projectId, taskId);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      toast.success('Task deleted.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const res = await taskService.update(projectId, taskId, { status });
      setTasks((prev) => prev.map((t) => t._id === taskId ? res.data.data.task : t));
      toast.success('Status updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading && !project) return <><Navbar /><Spinner text="Loading project..." /></>;
  if (!project) return null;

  const allMembers = [project.admin, ...project.members];
  const todoTasks = tasks.filter((t) => t.status === 'Todo');
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress');
  const doneTasks = tasks.filter((t) => t.status === 'Done');

  return (
    <div className="min-h-screen bg-gray-950 text-gray-50 pb-10">
      <Navbar />
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">

        <button 
          onClick={() => navigate('/projects')} 
          className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-300 transition-colors mb-6 w-fit focus:outline-none"
        >
          <FiArrowLeft /> Back to Projects
        </button>

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-10 animate-fade-in">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight truncate">
                {project.name}
              </h1>
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border flex items-center gap-1.5 ${
                isAdmin 
                  ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' 
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              }`}>
                {isAdmin ? <FiShield className="w-3.5 h-3.5" /> : <FiUser className="w-3.5 h-3.5" />}
                {isAdmin ? 'Admin' : 'Member'}
              </span>
            </div>
            <p className="text-gray-400 text-base max-w-3xl leading-relaxed">
              {project.description || 'No description provided'}
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAdmin && (
              <>
                <button 
                  onClick={() => setShowAddMember(true)} 
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 font-semibold hover:bg-indigo-500/20 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <FiUserPlus className="w-4 h-4" /> Add Member
                </button>
                <button 
                  onClick={() => setShowCreateTask(true)} 
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <AddTaskIcon className="w-5 h-5" /> New Task
                </button>
              </>
            )}
          </div>
        </div>

        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-5 mb-8 flex flex-col md:flex-row md:items-center gap-4 animate-fade-in" style={{ animationDelay: '50ms' }}>
          <div className="flex items-center gap-2 text-gray-400 font-semibold shrink-0 md:border-r md:border-gray-800 md:pr-4">
            <TeamIcon className="w-5 h-5" />
            Team ({allMembers.length})
          </div>
          <div className="flex flex-wrap gap-2 md:gap-3 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {allMembers.map((m) => {
              const isMemberAdmin = m._id === project.admin._id;
              return (
                <div 
                  key={m._id} 
                  className="flex items-center gap-2.5 bg-black/40 border border-gray-800 rounded-xl p-2 pr-3 min-w-[140px] shrink-0"
                >
                  <Avatar name={m.name} size={32} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-100 truncate leading-tight">{m.name}</p>
                    <p className={`text-[10px] font-bold uppercase tracking-wider truncate leading-tight mt-0.5 ${
                      isMemberAdmin ? 'text-indigo-400' : 'text-gray-500'
                    }`}>
                      {isMemberAdmin ? 'Admin' : 'Member'}
                    </p>
                  </div>
                  {isAdmin && !isMemberAdmin && (
                    <button
                      onClick={() => handleRemoveMember(m._id, m.name)}
                      className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors focus:outline-none"
                      title={`Remove ${m.name}`}
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="relative flex-1 max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-500" />
            </div>
            <input
              type="text" 
              placeholder="Search tasks by title or desc..."
              value={search} 
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
          
          <div className="relative w-full sm:w-48">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiFilter className="text-gray-500" />
            </div>
            <select
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none w-full pl-10 pr-8 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-sm text-gray-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer font-medium"
            >
              <option value="">All Statuses</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
          
          <div className="hidden md:flex items-center px-4 text-sm font-medium text-gray-500 bg-gray-900/50 border border-gray-800 rounded-xl">
            {tasks.length} task{tasks.length !== 1 ? 's' : ''} found
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: '150ms' }}>
          
          <div className="bg-black/20 border border-blue-500/20 rounded-2xl p-4 flex flex-col h-[calc(100vh-320px)] min-h-[500px]">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="font-bold text-blue-400 flex items-center gap-2">
                <FiCircle className="w-4 h-4" /> Todo
              </h3>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full text-xs font-bold">
                {todoTasks.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
              {todoTasks.length === 0 ? (
                <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-800 rounded-xl">
                  <p className="text-gray-500 text-sm font-medium">No tasks here</p>
                </div>
              ) : (
                todoTasks.map((t) => <TaskCard key={t._id} task={t} isAdmin={isAdmin} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} members={project.members} admin={project.admin} />)
              )}
            </div>
          </div>

          <div className="bg-black/20 border border-amber-500/20 rounded-2xl p-4 flex flex-col h-[calc(100vh-320px)] min-h-[500px]">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="font-bold text-amber-400 flex items-center gap-2">
                <FiClock className="w-4 h-4" /> In Progress
              </h3>
              <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full text-xs font-bold">
                {inProgressTasks.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
              {inProgressTasks.length === 0 ? (
                <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-800 rounded-xl">
                  <p className="text-gray-500 text-sm font-medium">No tasks here</p>
                </div>
              ) : (
                inProgressTasks.map((t) => <TaskCard key={t._id} task={t} isAdmin={isAdmin} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} members={project.members} admin={project.admin} />)
              )}
            </div>
          </div>

          <div className="bg-black/20 border border-emerald-500/20 rounded-2xl p-4 flex flex-col h-[calc(100vh-320px)] min-h-[500px]">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="font-bold text-emerald-400 flex items-center gap-2">
                <CompletedIcon className="w-4 h-4" /> Done
              </h3>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-xs font-bold">
                {doneTasks.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
              {doneTasks.length === 0 ? (
                <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-800 rounded-xl">
                  <p className="text-gray-500 text-sm font-medium">No tasks here</p>
                </div>
              ) : (
                doneTasks.map((t) => <TaskCard key={t._id} task={t} isAdmin={isAdmin} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} members={project.members} admin={project.admin} />)
              )}
            </div>
          </div>

        </div>
      </main>

      <Modal isOpen={showAddMember} onClose={() => setShowAddMember(false)} title="Add Team Member">
        <form onSubmit={handleAddMember} className="space-y-5">
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex items-start gap-3">
            <FiUserPlus className="text-indigo-400 mt-0.5 w-5 h-5 shrink-0" />
            <p className="text-sm text-indigo-200">
              Enter the registered email address of the user you want to add to <strong>{project.name}</strong>.
            </p>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-300">User Email Address</label>
            <input
              type="email" placeholder="colleague@example.com"
              value={memberEmail} required
              onChange={(e) => setMemberEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
          
          <div className="flex gap-3 pt-4">
            <button 
              type="button" 
              onClick={() => setShowAddMember(false)} 
              className="flex-1 py-3 px-4 rounded-xl border border-gray-800 text-gray-300 font-bold hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting} 
              className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? <Spinner size={20} /> : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showCreateTask} onClose={() => setShowCreateTask(false)} title="Create New Task" width="max-w-2xl">
        <form onSubmit={handleCreateTask} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-300">Task Title *</label>
            <input 
              type="text" placeholder="What needs to be done?" required
              value={taskForm.title}
              onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-medium"
            />
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-300">Description</label>
            <textarea 
              rows={3} placeholder="Add more details about this task..."
              value={taskForm.description}
              onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-y"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2 relative">
              <label className="block text-sm font-semibold text-gray-300">Assign To</label>
              <select 
                value={taskForm.assignedTo}
                onChange={(e) => setTaskForm((p) => ({ ...p, assignedTo: e.target.value }))}
                className="appearance-none w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer"
              >
                <option value="">Unassigned</option>
                {allMembers.map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 top-7 flex items-center px-4 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
            
            <div className="space-y-2 relative">
              <label className="block text-sm font-semibold text-gray-300">Status</label>
              <select 
                value={taskForm.status}
                onChange={(e) => setTaskForm((p) => ({ ...p, status: e.target.value }))}
                className="appearance-none w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer font-medium"
              >
                <option>Todo</option>
                <option>In Progress</option>
                <option>Done</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 top-7 flex items-center px-4 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-300">Due Date & Time</label>
            <input 
              type="datetime-local" 
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all [color-scheme:dark]"
            />
          </div>
          
          <div className="flex gap-3 pt-4">
            <button 
              type="button" 
              onClick={() => setShowCreateTask(false)} 
              className="flex-1 py-3 px-4 rounded-xl border border-gray-800 text-gray-300 font-bold hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={submitting} 
              className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? <Spinner size={20} /> : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetailPage;
