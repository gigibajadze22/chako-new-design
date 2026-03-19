// src/components/PageWrapper.jsx
import React from 'react';

function PageWrapper({ children }) {
  return (
    <div className="relative min-h-screen bg-gray-100 overflow-hidden">
      {/* ნისლის/გრადიენტის ეფექტები */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" style={{ animationDelay: '-2s' }}></div>
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" style={{ animationDelay: '-4s' }}></div>
        <div className="absolute bottom-0 left-1/4 w-1/2 h-1/2 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" style={{ animationDelay: '-6s' }}></div>
      </div>
      
      {/* კონტენტი ნისლის თავზე */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

export default PageWrapper;