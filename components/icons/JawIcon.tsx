import React from 'react';

export const JawIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18.9 22a4 4 0 0 0 2.1-7.5l-6-6-4 4-6 6a4 4 0 0 0 5.5 5.5Z"/>
    <path d="M13 17.5 12 19l-1.5-1.5"/>
    <path d="m5 16-.5.5a4 4 0 0 0 0 5.5L6 23"/>
    <path d="m18 11 1-1a4 4 0 0 0-5.5-5.5L12 6"/>
    <path d="m18 5-1.5 1.5"/>
  </svg>
);
