import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-4 sm:px-6 lg:px-8 py-4">
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <img src={logo} alt="Logo" className="h-8 w-auto" />
          <span className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-emerald-400 tracking-tight">
            TaskFlow
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          {user && (
            <button
              onClick={() => navigate('/profile')}
              className="text-sm text-gray-300 font-medium hidden sm:block hover:text-indigo-400 transition-colors focus:outline-none"
              title="View Profile"
            >
              {user.name}
            </button>
          )}
          <button 
            onClick={handleLogout}
            className="text-sm font-semibold text-gray-400 hover:text-white transition-colors focus:outline-none"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
