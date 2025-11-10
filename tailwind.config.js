
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'christmas-red': '#c8102e',
        'christmas-green': '#00703c',
        'christmas-gold': '#ffb81c',
        'snow-white': '#f0f4f7',
        'night-dark': '#0f172a',
        'night-light': '#1e293b',
      },
      boxShadow: {
        'glow-red': '0 0 15px 5px rgba(200, 16, 46, 0.7)',
        'glow-green': '0 0 15px 5px rgba(0, 112, 60, 0.7)',
        'glow-blue': '0 0 15px 5px rgba(59, 130, 246, 0.7)',
        'glow-gold': '0 0 15px 5px rgba(255, 184, 28, 0.7)',
        'glow-white': '0 0 15px 5px rgba(240, 244, 247, 0.7)',
        'glow-purple': '0 0 15px 5px rgba(168, 85, 247, 0.7)',
        'glow-pink': '0 0 15px 5px rgba(236, 72, 153, 0.7)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
