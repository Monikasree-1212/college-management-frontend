/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        navy: {
          50:'#e8eaf6',
          100:'#c5cae9',
          200:'#9fa8da',
          300:'#7986cb',
          400:'#5c6bc0',
          500:'#3949ab',
          600:'#1a237e',
          700:'#0d1757',
          800:'#080e3b',
          900:'#04071f',
        },
        gold: {
          100:'#fff8e1',
          200:'#ffecb3',
          300:'#ffe082',
          400:'#ffd54f',
          500:'#ffca28',
          600:'#c9a227',
          700:'#a07d1c',
          800:'#7a5c0f',
          900:'#4e3a06',
        },
      },
    },
  },
  plugins: [],
};