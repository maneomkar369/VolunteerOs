/**
 * Card Component - Premium SaaS Style
 */
import React from 'react';

export const Card = ({
  children,
  title,
  subtitle,
  onClick,
  hoverable = true,
  className = '',
  footer,
}) => {
  return (
    <div
      onClick={onClick}
      className={`
        card-premium p-6 md:p-8 bg-white flex flex-col border border-slate-100
        ${hoverable ? 'hover:shadow-premium hover:border-primary/20' : ''} 
        ${onClick ? 'cursor-pointer active:scale-[0.99]' : ''}
        ${className}
      `}
    >
      {(title || subtitle) && (
        <div className="mb-8">
          {title && (
            <h3 className="text-xl font-black text-text-dark tracking-tighter leading-tight">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="text-sm text-text-light font-medium mt-1.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <div className="flex-1 text-text-light font-medium leading-relaxed">
        {children}
      </div>
      {footer && (
        <div className="mt-8 pt-6 border-t border-border flex items-center justify-end">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
