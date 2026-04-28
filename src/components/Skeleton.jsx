import React from 'react';

/**
 * Skeleton component for loading states with dark mode support and smooth easing
 */
const Skeleton = ({ className, width, height, circle, variant = 'rectangular' }) => {
  const isCircle = circle || variant === 'circular';
  
  return (
    <div 
      className={`
        animate-pulse bg-slate-200
        ${isCircle ? 'rounded-full' : 'rounded-lg'}
        ${className}
      `}
      style={{ 
        width: width || (variant === 'circular' ? height : '100%'), 
        height: height || '20px',
        animationDuration: '2s',
        animationTimingFunction: 'cubic-bezier(0.4, 0, 0.6, 1)'
      }}
      role="status"
      aria-label="Loading..."
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Skeleton;
