/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ember: {
          50: '#fdf5ef',
          100: '#fae8d7',
          200: '#f4cfae',
          300: '#ecae7c',
          400: '#e2864b',
          500: '#d96626',
          600: '#c94e1d',
          700: '#a73a1b',
          800: '#86301d',
          900: '#6e2a1c',
          950: '#3d120c',
        },
        cream: {
          50: '#fffdf9',
          100: '#fdf8ee',
          200: '#f7ecd7',
          300: '#eddbc0',
          400: '#ddc3a4',
          500: '#c9a583',
        },
      },
    },
  },
  plugins: [],
};
