import React from 'react';
import { Card } from './index';
import { COLORS } from '../utils/constants';

const MetricsGrid = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
      {metrics.map((metric, index) => (
        <div 
          key={index} 
          className="bg-white p-6 md:p-8 rounded-[24px] border border-slate-100 shadow-premium hover:shadow-premium-hover transition-all duration-300 group relative overflow-hidden"
        >
          {/* Subtle background decoration */}
          <div 
            className="absolute top-0 right-0 w-24 h-24 -mr-12 -mt-12 rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity"
            style={{ backgroundColor: metric.iconColor || COLORS.primary }}
          ></div>

          <div className="flex items-center justify-between mb-6 relative z-10">
            <div 
              className="p-3.5 rounded-2xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-sm" 
              style={{ 
                backgroundColor: metric.bgColor ? (metric.bgColor.startsWith('#') ? `${metric.bgColor}15` : undefined) : `${COLORS.primary}15`,
                color: metric.iconColor || COLORS.primary 
              }}
            >
              {React.cloneElement(metric.icon, { size: 22 })}
            </div>
            {metric.trend && (
              <span 
                className={`text-[10px] font-black px-2.5 py-1.5 rounded-full flex items-center gap-1 uppercase tracking-wider`}
                style={{ 
                  backgroundColor: metric.trend.type === 'up' ? `${COLORS.success}15` : `${COLORS.error}15`,
                  color: metric.trend.type === 'up' ? COLORS.success : COLORS.error
                }}
              >
                {metric.trend.type === 'up' ? '↑' : '↓'} {metric.trend.value}%
              </span>
            )}
          </div>
          
          <div className="relative z-10">
            <h3 className="text-text-light text-[10px] font-black uppercase tracking-[0.15em] mb-2">{metric.label}</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-text-dark text-3xl md:text-4xl font-black tracking-tighter">
                {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
              </span>
              {metric.unit && <span className="text-text-light text-xs font-bold uppercase tracking-widest">{metric.unit}</span>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MetricsGrid;
