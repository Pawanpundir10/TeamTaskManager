import React from 'react';

const Badge = ({ status, className = '' }) => {
  const getStyles = () => {
    switch (status?.toLowerCase()) {
      case 'todo':
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
      case 'in-progress':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'done':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const formatText = (text) => {
    if (!text) return 'Unknown';
    return text.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider border rounded-md whitespace-nowrap ${getStyles()} ${className}`}>
      {formatText(status)}
    </span>
  );
};

export default Badge;
