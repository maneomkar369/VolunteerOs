/**
 * Select Component - Premium
 */
import React from 'react';

export const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error,
  disabled = false,
  required = false,
  className = '',
}) => {
  return (
    <div className={`mb-6 w-full ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-slate-700 mb-2 tracking-wide transition-colors">
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}
      <div className="relative group">
        <select
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`
            w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 transition-all duration-300 outline-none appearance-none cursor-pointer
            ${error 
              ? 'border-error ring-error/10' 
              : 'border-slate-100 group-hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10'}
            ${disabled ? 'bg-slate-50 cursor-not-allowed opacity-60' : ''}
          `}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-slate-600 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
      {error && (
        <p className="mt-2 text-xs font-medium text-error animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
};

export default Select;
