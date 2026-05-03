import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiTrash2, FiClock, FiShield, FiFolder } from 'react-icons/fi';
import { DashboardIcon, AddTaskIcon, TeamIcon } from '../components/CustomIcons';
import { projectService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Spinner, Modal, Avatar, EmptyState } from '../components';
import Navbar from '../components/Navbar';
import { getErrorMessage, timeAgo } from '../utils/helpers';

const ProjectCard = ({ project, currentUserId, onDelete, onClick }) => {
  const isAdmin = project.admin._id === currentUserId;
  
  return (
    <div 
      className="group bg-gray-900 border border-gray-800 rounded-3xl p-6 cursor-pointer hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <h3 className="text-lg font-bold text-gray-50 truncate">{project.name}</h3>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase border flex items-center gap-1 w-fit ${
              isAdmin 
                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' 
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            }`}>
              {isAdmin ? <FiShield className="w-3 h-3" /> : <TeamIcon className="w-3 h-3" />}
              {isAdmin ? 'Admin' : 'Member'}
            </span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed line-clamp-2">
            {project.description || 'No description provided'}
          </p>
        </div>
        
        {isAdmin && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(project._id, project.name); }}
            className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/50 shrink-0"
            title="Delete Project"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="mt-auto pt-5 border-t border-gray-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[project.admin, ...project.members].slice(0, 4).map((m, i) => (
              <Avatar 
                key={m._id} 
                name={m.name} 
                size={32} 
                className={`border-2 border-surface ${i === 0 ? 'ring-2 ring-indigo-500/50 ring-offset-2 ring-offset-surface' : ''}`} 
              />
            ))}
            {project.members.length + 1 > 4 && (
              <div className="w-8 h-8 rounded-full bg-gray-800 border-2 border-surface flex items-center justify-center text-xs font-bold text-gray-300 z-10">
                +{project.members.length + 1 - 4}
              </div>
            )}
          </div>
          <span className="text-gray-400 text-xs font-medium">
            {project.members.length + 1} member{project.members.length !== 0 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
          <FiClock className="w-3.5 h-3.5" />
          {timeAgo(project.createdAt)}
        </div>
      </div>
    </div>
  );
};

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [creating, setCreating] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const res = await projectService.getAll();
      setProjects(res.data.data.projects);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await projectService.create(form);
      setProjects((prev) => [res.data.data.project, ...prev]);
      setForm({ name: '', description: '' });
      setShowCreate(false);
      toast.success('Project created!');
      navigate(`/projects/${res.data.data.project._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (projectId, name) => {
    if (!window.confirm(`Delete "${name}" and all its tasks? This cannot be undone.`)) return;
    try {
      await projectService.delete(projectId);
      setProjects((prev) => prev.filter((p) => p._id !== projectId));
      toast.success('Project deleted.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-50 pb-20">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 animate-fade-in">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Projects</h1>
            <p className="mt-2 text-gray-400 font-medium flex items-center gap-2">
              <DashboardIcon className="w-5 h-5 inline-block" /> You are part of {projects.length} project{projects.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button 
            onClick={() => setShowCreate(true)} 
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-background"
          >
            <AddTaskIcon className="w-5 h-5" /> New Project
          </button>
        </div>

        {loading ? (
          <Spinner text="Loading projects..." />
        ) : projects.length === 0 ? (
          <div className="animate-fade-in">
            <EmptyState 
              icon={FiFolder} 
              title="No projects yet"
              description="Create your first project and start managing tasks."
              action={
                <button 
                  onClick={() => setShowCreate(true)} 
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg hover:shadow-indigo-500/30 transition-all"
                >
                  <AddTaskIcon className="w-5 h-5" /> Create Project
                </button>
              } 
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
            {projects.map((proj) => (
              <ProjectCard
                key={proj._id}
                project={proj}
                currentUserId={user?._id}
                onDelete={handleDelete}
                onClick={() => navigate(`/projects/${proj._id}`)}
              />
            ))}
          </div>
        )}
      </main>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Project">
        <form onSubmit={handleCreate} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-300">Project Name *</label>
            <input
              type="text" placeholder="e.g. Website Redesign"
              value={form.name} required
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-300">Description</label>
            <textarea
              placeholder="What is this project about?"
              value={form.description} rows={3}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-gray-800 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-y"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button 
              type="button" 
              onClick={() => setShowCreate(false)} 
              className="flex-1 py-3 px-4 rounded-xl border border-gray-800 text-gray-300 font-bold hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={creating} 
              className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {creating ? <Spinner size={20} /> : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectsPage;
