/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          50: '#f0f0f5',
          100: '#d1d1e0',
          200: '#a3a3c0',
          300: '#7575a0',
          400: '#474780',
          500: '#1a1a40',
          600: '#15153a',
          700: '#101030',
          800: '#0a0a25',
          900: '#05051a',
        },
        teal: {
          400: '#4dd9d9',
          500: '#26c6c6',
          600: '#1aafaf',
        },
        violet: {
          400: '#a855f7',
          500: '#9333ea',
          600: '#7c3aed',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif']
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          from: { boxShadow: '0 0 10px #26c6c6' },
          to: { boxShadow: '0 0 20px #26c6c6, 0 0 40px #26c6c6' },
        }
      }
    },
  },
  plugins: [],
}
