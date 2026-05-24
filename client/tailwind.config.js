import brand from './src/brand.config.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: brand.accentColor,
          dark: '#1b6b8a',
          light: '#e8f4f8',
        },
        ink: {
          DEFAULT: '#0c1222',
          muted: '#5c6578',
        },
        surface: {
          DEFAULT: '#fafbfc',
          elevated: '#ffffff',
        },
        border: '#e8ecf2',
      },
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Instrument Sans', 'DM Sans', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(12 18 34 / 0.04), 0 8px 24px rgb(12 18 34 / 0.06)',
        'card-hover': '0 4px 8px rgb(12 18 34 / 0.04), 0 16px 40px rgb(12 18 34 / 0.1)',
        nav: '0 1px 0 rgb(12 18 34 / 0.05), 0 8px 32px rgb(12 18 34 / 0.06)',
      },
      borderRadius: {
        card: '1.25rem',
      },
    },
  },
  plugins: [],
};
