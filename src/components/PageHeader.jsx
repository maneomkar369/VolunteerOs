import React from 'react';
import { FaPlus } from 'react-icons/fa';
import { COLORS } from '../utils/constants';

export const PageHeader = ({ title, subtitle, actions }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
      <div className="space-y-1">
        <h1 className="text-3xl md:text-4xl font-black text-text-dark tracking-tighter">
          {title}
        </h1>
        {subtitle && (
          <p className="text-text-light text-sm md:text-base font-medium max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-3">
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={action.onClick}
              className={`
                flex items-center justify-center px-5 py-3 rounded-xl font-bold transition-all active:scale-95 shadow-soft hover:shadow-premium
                ${action.variant === 'primary' 
                  ? 'bg-primary text-white hover:bg-primary-dark' 
                  : 'bg-white text-text-dark border border-slate-100 hover:bg-slate-50'}
                flex-1 sm:flex-none min-w-[140px] sm:min-w-0
              `}
            >
              {action.icon && <span className="mr-2.5 text-lg">{action.icon}</span>}
              <span className="text-sm whitespace-nowrap">{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
