/**
 * Badge Component - Premium SaaS Style
 */
import React from 'react';

export const Badge = ({ label, type = 'info', variant = 'light', className = '' }) => {
  const types = {
    primary: 'bg-primary border-primary text-white',
    success: 'bg-success border-success text-white',
    warning: 'bg-warning border-warning text-white',
    error: 'bg-error border-error text-white',
    info: 'bg-info border-info text-white',
    accent: 'bg-accent border-accent text-white',
  };

  const lightTypes = {
    primary: 'bg-primary/10 border-primary/20 text-primary',
    success: 'bg-success/10 border-success/20 text-success',
    warning: 'bg-warning/10 border-warning/20 text-warning',
    error: 'bg-error/10 border-error/20 text-error',
    info: 'bg-info/10 border-info/20 text-info',
    accent: 'bg-accent/10 border-accent/20 text-accent',
  };

  const outlineTypes = {
    primary: 'bg-transparent border-primary text-primary',
    success: 'bg-transparent border-success text-success',
    warning: 'bg-transparent border-warning text-warning',
    error: 'bg-transparent border-error text-error',
    info: 'bg-transparent border-info text-info',
    accent: 'bg-transparent border-accent text-accent',
  };

  const variantStyles = {
    solid: types[type],
    light: lightTypes[type],
    outline: outlineTypes[type],
  };

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {label}
    </span>
  );
};

export default Badge;
