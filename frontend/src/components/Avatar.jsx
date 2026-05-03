import React from 'react';
import { TeamIcon } from './CustomIcons';

const Avatar = ({ name, size = 32, className = '' }) => {
  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const getColors = (name) => {
    const colors = [
      'from-indigo-500 to-purple-500',
      'from-emerald-400 to-teal-500',
      'from-rose-400 to-red-500',
      'from-amber-400 to-orange-500',
      'from-cyan-400 to-blue-500'
    ];
    if (!name) return colors[0];
    const index = name.length % colors.length;
    return colors[index];
  };

  return (
    <div 
      className={`flex items-center justify-center rounded-full bg-gradient-to-br text-white font-bold shrink-0 ${getColors(name)} ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(10, size / 2.5) }}
      title={name}
    >
      {name ? getInitials(name) : <TeamIcon className="w-1/2 h-1/2" />}
    </div>
  );
};

export default Avatar;
