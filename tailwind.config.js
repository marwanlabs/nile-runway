/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Bodoni Moda"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        studio: {
          bg: '#FFFFFF',
          card: '#F6F5F2',
          ink: '#111111',
          muted: '#6B6B6B',
          hairline: '#EAEAEA',
        },
      },
      boxShadow: {
        pill: '0 4px 24px rgba(0, 0, 0, 0.08)',
        drawer: '0 12px 48px rgba(0, 0, 0, 0.12)',
      },
    },
  },
  plugins: [],
};
