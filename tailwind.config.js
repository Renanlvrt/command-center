/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/ui/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#0f1115',
        'obsidian-glass': 'rgba(15, 17, 21, 0.75)',
        gold: {
          400: '#FBBF24',
          500: '#F59E0B',
          glow: 'rgba(245, 158, 11, 0.5)'
        },
        ivory: '#FAF9F6',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      animation: {
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-breathe': 'glow-breathe 3s ease-in-out infinite',
      },
      keyframes: {
        'glow-breathe': {
          '0%, 100%': { boxShadow: '0 0 15px rgba(245, 158, 11, 0.2)' },
          '50%': { boxShadow: '0 0 25px rgba(245, 158, 11, 0.6)' },
        }
      }
    },
  },
  plugins: [],
}
