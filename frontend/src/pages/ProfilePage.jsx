import React from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Avatar } from '../components';
import { FiUser, FiMail, FiShield, FiClock } from 'react-icons/fi';

const ProfilePage = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-50 pb-20 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20 relative z-10">
        
        <div className="bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl animate-fade-in">
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">
            
            {/* Avatar Section */}
            <div className="flex flex-col items-center shrink-0">
              <div className="p-1 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-emerald-500">
                <div className="p-1 bg-gray-900 rounded-full">
                  <Avatar name={user.name} size={140} className="text-5xl" />
                </div>
              </div>
              <span className="mt-6 px-4 py-1.5 rounded-full text-xs font-extrabold tracking-widest uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5 shadow-lg shadow-indigo-500/5">
                <FiShield className="w-3.5 h-3.5" />
                Verified User
              </span>
            </div>

            {/* User Details Section */}
            <div className="flex-1 w-full space-y-8">
              <div>
                <h1 className="text-3xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 tracking-tight text-center md:text-left">
                  {user.name}
                </h1>
                <p className="mt-2 text-gray-400 font-medium text-center md:text-left flex items-center justify-center md:justify-start gap-2">
                  Welcome to your personal profile dashboard
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="bg-black/40 border border-gray-800/60 rounded-2xl p-5 hover:border-gray-700 transition-colors group">
                  <div className="flex items-center gap-3 mb-1 text-gray-500 font-medium text-sm">
                    <FiUser className="w-4 h-4 group-hover:text-indigo-400 transition-colors" />
                    Full Name
                  </div>
                  <div className="text-lg font-bold text-gray-100">
                    {user.name}
                  </div>
                </div>

                <div className="bg-black/40 border border-gray-800/60 rounded-2xl p-5 hover:border-gray-700 transition-colors group">
                  <div className="flex items-center gap-3 mb-1 text-gray-500 font-medium text-sm">
                    <FiMail className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
                    Email Address
                  </div>
                  <div className="text-lg font-bold text-gray-100 break-all">
                    {user.email}
                  </div>
                </div>

                <div className="bg-black/40 border border-gray-800/60 rounded-2xl p-5 hover:border-gray-700 transition-colors group sm:col-span-2">
                  <div className="flex items-center gap-3 mb-1 text-gray-500 font-medium text-sm">
                    <FiClock className="w-4 h-4 group-hover:text-purple-400 transition-colors" />
                    Account ID
                  </div>
                  <div className="text-lg font-mono font-medium text-gray-400 break-all">
                    {user._id}
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

      </main>
    </div>
  );
};

export default ProfilePage;
