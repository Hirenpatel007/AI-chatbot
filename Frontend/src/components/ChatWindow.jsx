import React from 'react';

function ChatWindow({ children }) {
  return (
    <div className="flex-1 overflow-y-auto px-6 py-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {children}
      </div>
    </div>
  );
}

export default ChatWindow;