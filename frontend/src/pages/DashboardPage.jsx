import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  FiFolder, FiCheckSquare, FiClock, FiAlertCircle, 
  FiPieChart, FiLayout, FiChevronRight, FiCalendar
} from 'react-icons/fi';
import {
  DashboardIcon, TasksIcon, CompletedIcon, ProgressIcon, PriorityIcon, ReportsIcon, CalendarIcon
} from '../components/CustomIcons';
import { dashboardService } from '../services/api';
import { Spinner, Badge, Avatar, EmptyState } from '../components';
import Navbar from '../components/Navbar';
import { formatDate, isOverdue, getErrorMessage } from '../utils/helpers';

const StatCard = ({ label, value, icon: Icon, colorClass, bgClass }) => (
  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${bgClass}`}>
      <Icon className={`w-6 h-6 ${colorClass}`} />
    </div>
    <div>
      <p className="text-gray-400 text-sm font-semibold tracking-wide mb-1">{label}</p>
      <p className="text-gray-50 text-2xl font-extrabold">{value}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await dashboardService.get();
        setData(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <><Navbar /><Spinner text="Loading your dashboard..." /></>;
  if (!data) return null;

  const { stats, projects, overdueTasksList, myTasks } = data;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-50 pb-20">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
        <div className="mb-10 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Dashboard
          </h1>
          <p className="mt-2 text-gray-400 font-medium">
            Welcome back! Here's an overview of your projects and tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <StatCard 
            label="Total Projects" value={stats.totalProjects} icon={DashboardIcon} 
            colorClass="text-indigo-400" bgClass="bg-indigo-500/10 border border-indigo-500/20" 
          />
          <StatCard 
            label="Total Tasks" value={stats.totalTasks} icon={TasksIcon} 
            colorClass="text-purple-400" bgClass="bg-purple-500/10 border border-purple-500/20" 
          />
          <StatCard 
            label="Completed" value={stats.completedTasks} icon={CompletedIcon} 
            colorClass="text-emerald-400" bgClass="bg-emerald-500/10 border border-emerald-500/20" 
          />
          <StatCard 
            label="In Progress" value={stats.inProgressTasks} icon={ProgressIcon} 
            colorClass="text-amber-400" bgClass="bg-amber-500/10 border border-amber-500/20" 
          />
          <StatCard 
            label="Overdue" value={stats.overdueTasks} icon={PriorityIcon} 
            colorClass="text-red-400" bgClass="bg-red-500/10 border border-red-500/20" 
          />
          <StatCard 
            label="Completion" value={`${stats.completionRate}%`} icon={ReportsIcon} 
            colorClass="text-cyan-400" bgClass="bg-cyan-500/10 border border-cyan-500/20" 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
          
          <section className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <DashboardIcon className="w-5 h-5 text-indigo-400" /> My Projects
              </h2>
              <button
                onClick={() => navigate('/projects')}
                className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
              >
                View All <FiChevronRight className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            
            {projects.length === 0 ? (
              <EmptyState 
                icon={FiFolder} title="No projects yet"
                description="Create your first project to get started."
                action={
                  <button 
                    onClick={() => navigate('/projects')} 
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg hover:shadow-indigo-500/30 transition-all"
                  >
                    Create Project
                  </button>
                } 
              />
            ) : (
              <div className="flex flex-col gap-3">
                {projects.slice(0, 5).map((proj) => (
                  <div 
                    key={proj._id}
                    onClick={() => navigate(`/projects/${proj._id}`)}
                    className="group bg-gray-900 border border-gray-800 hover:border-indigo-500/50 rounded-2xl p-4 cursor-pointer transition-all duration-200 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-gray-100 group-hover:text-indigo-400 transition-colors">
                        {proj.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 font-medium">
                        {proj.members.length + 1} members
                      </p>
                    </div>
                    <div className="flex -space-x-2">
                      {[proj.admin, ...proj.members].slice(0, 3).map((m) => (
                        <Avatar key={m._id} name={m.name} size={30} className="border-2 border-surface" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-gray-900/50 border border-gray-800 rounded-3xl p-6 shadow-sm">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
              <TasksIcon className="w-5 h-5 text-purple-400" /> My Assigned Tasks
            </h2>
            
            {myTasks.length === 0 ? (
              <EmptyState 
                icon={FiCheckSquare} title="No tasks assigned" 
                description="Tasks assigned to you will appear here." 
              />
            ) : (
              <div className="flex flex-col gap-3">
                {myTasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <div 
                      key={task._id}
                      onClick={() => navigate(`/projects/${task.projectId._id}`)}
                      className={`group border rounded-2xl p-4 cursor-pointer transition-all duration-200 ${
                        overdue 
                          ? 'bg-red-500/5 border-red-500/30 hover:border-red-500' 
                          : 'bg-gray-900 border-gray-800 hover:border-purple-500/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className={`font-bold transition-colors ${overdue ? 'text-red-100 group-hover:text-red-400' : 'text-gray-100 group-hover:text-purple-400'}`}>
                            {task.title}
                          </p>
                          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500 font-medium">
                            <span className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded-md">
                              <DashboardIcon className="w-3 h-3" /> {task.projectId.name}
                            </span>
                          </div>
                        </div>
                        <Badge status={task.status} />
                      </div>
                      
                      {task.dueDate && (
                        <div className={`flex items-center gap-1.5 mt-3 text-xs font-semibold ${overdue ? 'text-red-400' : 'text-gray-500'}`}>
                          {overdue ? <PriorityIcon className="w-3.5 h-3.5" /> : <CalendarIcon className="w-3.5 h-3.5" />}
                          {overdue ? 'Overdue: ' : 'Due: '}{formatDate(task.dueDate)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {overdueTasksList.length > 0 && (
          <section className="mt-12 animate-fade-in" style={{ animationDelay: '300ms' }}>
            <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-red-400">
              <PriorityIcon className="w-6 h-6" /> Overdue Tasks ({overdueTasksList.length})
            </h2>
            <div className="bg-red-500/5 border border-red-500/20 rounded-3xl overflow-hidden shadow-sm">
              {overdueTasksList.map((task, i) => (
                <div 
                  key={task._id}
                  onClick={() => navigate(`/projects/${task.projectId._id}`)}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-red-500/10 transition-colors ${
                    i < overdueTasksList.length - 1 ? 'border-b border-red-500/10' : ''
                  }`}
                >
                  <div>
                    <p className="font-bold text-red-200">{task.title}</p>
                    <p className="text-xs text-red-400/70 mt-1.5 font-medium flex items-center gap-2">
                      <DashboardIcon className="w-3.5 h-3.5" /> {task.projectId.name} 
                      <span className="w-1 h-1 rounded-full bg-red-500/50"></span> 
                      {task.assignedTo ? `Assigned to ${task.assignedTo.name}` : 'Unassigned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-red-400 bg-red-500/10 px-3 py-1.5 rounded-lg w-fit">
                    <CalendarIcon className="w-4 h-4" />
                    {formatDate(task.dueDate)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
