/**
 * Loading Spinner Component
 */
import React from 'react';
import { COLORS } from '../utils/constants';

export const Spinner = ({ size = 'medium', fullPage = false }) => {
  const sizes = {
    small: { size: '2rem' },
    sm: { size: '1.5rem' },
    medium: { size: '3rem' },
    md: { size: '3rem' },
    large: { size: '5rem' },
    lg: { size: '5rem' }
  };

  const currentSize = sizes[size] || sizes.medium;

  const spinnerStyle = {
    width: currentSize.size,
    height: currentSize.size,
    border: `4px solid ${COLORS.border}`,
    borderTop: `4px solid ${COLORS.primary}`,
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto'
  };

  const containerStyle = fullPage
    ? {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100%',
        backgroundColor: COLORS.background
      }
    : {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem'
      };

  return (
    <div style={containerStyle}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <div style={spinnerStyle} />
    </div>
  );
};

export default Spinner;
