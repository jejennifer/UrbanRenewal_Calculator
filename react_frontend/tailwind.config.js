/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#f0fdf4',
          DEFAULT: '#22c55e',
          dark: '#16a34a',
        },
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
