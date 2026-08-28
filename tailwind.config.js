/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        morandi: {
          bg: '#2a2725',
          surface: '#353130',
          border: '#4a4542',
          text: '#e8e2db',
          muted: '#9e958c',
          dim: '#6b635a',
          rose: '#c4a990',
          accent: '#c4a990',
          sage: '#9aab94',
          sand: '#d4c4b0',
          dusty: '#c49a94',
          delete: '#c49a94',
          success: '#9aab94',
        },
      },
    },
  },
  plugins: [],
};
