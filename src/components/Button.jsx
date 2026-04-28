/**
 * Button Component - Premium SaaS Style
 */
import React from 'react';

export const Button = ({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  type = 'button',
  className = '',
}) => {
  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-dark shadow-soft hover:shadow-premium',
    secondary: 'bg-accent text-white hover:bg-accent-dark shadow-soft hover:shadow-premium',
    outline: 'bg-white border border-border text-text-dark hover:bg-surface hover:border-text-light/30',
    danger: 'bg-error text-white hover:opacity-90 shadow-soft',
    ghost: 'bg-transparent text-text-light hover:bg-surface hover:text-text-dark',
  };

  const sizes = {
    small: 'px-4 py-2 text-sm',
    medium: 'px-6 py-3 text-base',
    large: 'px-8 py-4 text-lg',
  };

  const baseClasses = 'btn-premium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200';
  const widthClass = fullWidth ? 'w-full' : 'w-auto';
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
    >
      {loading ? (
        <div className="flex items-center space-x-2">
          <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Processing...</span>
        </div>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
