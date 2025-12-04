import React from 'react';

function Loader() {
  return (
    <div className="flex items-center gap-1">
      <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full"></span>
      <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full"></span>
      <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full"></span>
    </div>
  );
}

export default Loader;