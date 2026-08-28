/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        morandi: {
          bg: 'rgb(var(--c-bg) / <alpha-value>)',
          surface: 'rgb(var(--c-surface) / <alpha-value>)',
          border: 'rgb(var(--c-border) / <alpha-value>)',
          text: {
            DEFAULT: 'rgb(var(--c-text) / <alpha-value>)',
            primary: 'rgb(var(--c-text) / <alpha-value>)',
            secondary: 'rgb(var(--c-muted) / <alpha-value>)',
            dim: 'rgb(var(--c-dim) / <alpha-value>)',
          },
          muted: 'rgb(var(--c-muted) / <alpha-value>)',
          dim: 'rgb(var(--c-dim) / <alpha-value>)',
          rose: 'rgb(var(--c-accent) / <alpha-value>)',
          accent: 'rgb(var(--c-accent) / <alpha-value>)',
          sage: 'rgb(var(--c-success) / <alpha-value>)',
          sand: 'rgb(var(--c-highlight) / <alpha-value>)',
          dusty: 'rgb(var(--c-delete) / <alpha-value>)',
          delete: 'rgb(var(--c-delete) / <alpha-value>)',
          success: 'rgb(var(--c-success) / <alpha-value>)',
          deep: 'rgb(var(--c-deep) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
};