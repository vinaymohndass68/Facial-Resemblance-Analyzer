import React from 'react';

export const NoseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2c-2 3-2 5-2 9 0 2.5-4 2.5-4 5s4.5 4 7 4c.5 0 1-2 1-2"/>
    <path d="M12 2c2 3 2 5 2 9 0 2.5 4 2.5 4 5s-4.5 4-7 4c-.5 0-1-2-1-2"/>
  </svg>
);
