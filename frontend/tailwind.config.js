/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // We'll define multiple theme palettes in the CSS/React, 
        // but let's add some base color constants for the UI layout.
        gold: {
          50: '#fbf9ed',
          100: '#f5f0cf',
          200: '#ebdfa1',
          300: '#dec76b',
          400: '#d1ab3f',
          500: '#b88d2d',
          600: '#9b6e24',
          700: '#7d511d',
          800: '#67411c',
          900: '#56351b',
          950: '#321c0c',
        },
      },
      boxShadow: {
        'premium': '0 20px 50px -12px rgba(0, 0, 0, 0.8)',
        'board': '0 25px 50px -12px rgba(0, 0, 0, 0.9), 0 0 40px rgba(0, 0, 0, 0.4)',
        'glow': '0 0 15px rgba(212, 175, 55, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-gentle': 'bounce-gentle 2s ease-in-out infinite',
      },
      keyframes: {
        'bounce-gentle': {
          '0%, 100%': { transform: 'translateY(-3%)', animationTimingFunction: 'cubic-bezier(0.8, 0, 1, 1)' },
          '50%': { transform: 'translateY(0)', animationTimingFunction: 'cubic-bezier(0, 0, 0.2, 1)' },
        }
      }
    },
  },
  plugins: [],
}
