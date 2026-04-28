/**
 * Input Component - Premium SaaS Style
 */
import React from 'react';

export const Input = ({
  label,
  type = 'text',
  name,
  placeholder,
  value,
  onChange,
  onBlur,
  readOnly = false,
  error,
  disabled = false,
  required = false,
  helperText,
  className = '',
  icon: Icon,
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-text-dark mb-1.5 transition-colors">
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light transition-colors">
            <Icon size={18} />
          </div>
        )}
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          readOnly={readOnly}
          disabled={disabled}
          className={`
            input-premium
            ${Icon ? 'pl-11' : 'pl-4'}
            ${error 
              ? 'border-error ring-2 ring-error/10' 
              : 'border-border hover:border-text-light/30 focus:border-primary focus:ring-2 focus:ring-primary/10'}
            ${disabled ? 'bg-surface cursor-not-allowed opacity-60' : 'bg-white'}
            transition-all
          `}
        />
        {error && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-error">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>
      {(error || helperText) && (
        <p className={`mt-1.5 text-xs font-medium ${error ? 'text-error' : 'text-text-light'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
};

export default Input;
