/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          gold: {
            DEFAULT: '#B89B5E',
            light: '#D4AF37',
            dark: '#96793B',
            soft: '#F4ECE0',
            border: '#DFD1B8',
          },
          emerald: {
            DEFAULT: '#0F382A',
            light: '#1B5440',
            dark: '#082118',
          },
          ivory: {
            DEFAULT: '#FAF8F5',
            light: '#FFFFFF',
            dark: '#F0ECE1',
          },
          charcoal: {
            DEFAULT: '#18181B',
            muted: '#52525B',
            light: '#71717A',
            border: '#E4E4E7',
          }
        }
      },
      fontFamily: {
        arabic: ['Tajawal', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'luxury': '0 10px 30px -10px rgba(184, 155, 94, 0.15)',
        'card': '0 4px 20px -2px rgba(24, 24, 27, 0.05)',
      }
    },
  },
  plugins: [],
};
