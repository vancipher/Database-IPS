/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Al Marai', 'sans-serif'],
      },
      colors: {
        neon: {
          blue: '#00d9ff',
          cyan: '#00f0ff',
          purple: '#b000ff',
          pink: '#ff0080',
          green: '#00ff41',
        },
        rose: {
          50: '#fdf2f8',
          100: '#fce7f3',
          200: '#fbcfe8',
          300: '#f9a8d4',
          400: '#f472b6',
          500: '#ec4899',
          600: '#db2777',
          700: '#be123c',
          800: '#9d174d',
          900: '#831843',
        },
        sky: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c3d66',
        },
        dark: {
          bg: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          hover: '#475569',
        },
      },
      animation: {
        glow: 'glow 2s ease-in-out infinite',
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        flow: 'flow 3s linear infinite',
        drift: 'drift 6s ease-in-out infinite',
        flicker: 'flicker 0.15s infinite',
        slideIn: 'slideIn 0.5s ease-out',
        bounce: 'bounce 1s infinite',
        scanlines: 'scanlines 8s linear infinite',
        pulse3d: 'pulse3d 3s ease-in-out infinite',
        floatHeart: 'floatHeart 4s ease-in infinite',
        floatHeart2: 'floatHeart2 5s ease-in infinite',
        floatHeart3: 'floatHeart3 6s ease-in infinite',
      },
      keyframes: {
        glow: {
          '0%, 100%': { textShadow: '0 0 10px #00d9ff, 0 0 20px #00d9ff' },
          '50%': { textShadow: '0 0 20px #00d9ff, 0 0 30px #00d9ff' },
        },
        flow: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        drift: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        flicker: {
          '0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%': { opacity: 1 },
          '20%, 24%, 55%': { opacity: 0.4 },
        },
        slideIn: {
          '0%': { opacity: 0, transform: 'translateX(-20px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        scanlines: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        pulse3d: {
          '0%, 100%': { transform: 'scale(1)', opacity: 0.8 },
          '50%': { transform: 'scale(1.1)', opacity: 1 },
        },
        floatHeart: {
          '0%': { transform: 'translateY(0) rotate(0deg)', opacity: 0 },
          '10%': { opacity: 1 },
          '90%': { opacity: 1 },
          '100%': { transform: 'translateY(-500px) rotate(360deg)', opacity: 0 },
        },
        floatHeart2: {
          '0%': { transform: 'translateY(0) rotate(0deg) translateX(-40px)', opacity: 0 },
          '10%': { opacity: 1 },
          '90%': { opacity: 1 },
          '100%': { transform: 'translateY(-500px) rotate(-360deg) translateX(-40px)', opacity: 0 },
        },
        floatHeart3: {
          '0%': { transform: 'translateY(0) rotate(0deg) translateX(40px)', opacity: 0 },
          '10%': { opacity: 1 },
          '90%': { opacity: 1 },
          '100%': { transform: 'translateY(-500px) rotate(360deg) translateX(40px)', opacity: 0 },
        },
      },
      boxShadow: {
        glow: '0 0 20px rgba(0, 217, 255, 0.5)',
        'glow-lg': '0 0 40px rgba(0, 217, 255, 0.6)',
        'glow-red': '0 0 20px rgba(255, 0, 80, 0.5)',
        neon: '0 0 10px rgba(0, 217, 255, 0.3)',
      },
    },
  },
  plugins: [],
};
