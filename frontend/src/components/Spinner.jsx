import React from 'react';

const Spinner = ({ text, size = 24, className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div 
        className="border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-[spin_0.8s_linear_infinite]"
        style={{ width: size, height: size }}
      />
      {text && <span className="text-sm font-medium text-gray-400">{text}</span>}
    </div>
  );
};

export default Spinner;
