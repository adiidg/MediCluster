/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}", // This line is important
  ],
  darkMode: 'class', // This enables dark mode based on a class on the <html> tag
  theme: {
    extend: {},
  },
  plugins: [],
}