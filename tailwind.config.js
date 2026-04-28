/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1A3A8F',
          dark: '#152E72',
          light: '#254DB3',
        },
        accent: {
          DEFAULT: '#00C853',
          dark: '#00A846',
          light: '#33D375',
        },
        background: '#FFFFFF',
        surface: '#F9FAFB',
        'text-dark': '#1F2937',
        'text-light': '#6B7280',
        border: '#E5E7EB',
        error: '#EF4444',
        warning: '#F59E0B',
        success: '#10B981',
        info: '#3B82F6',
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 10px -2px rgba(0, 0, 0, 0.02)',
        'premium': '0 10px 30px -5px rgba(26, 58, 143, 0.1), 0 4px 10px -2px rgba(26, 58, 143, 0.05)',
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
