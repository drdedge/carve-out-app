/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#3f4143',
        'accent': '#d0353b',
        'secondary': '#99a0a1',
      },
    },
  },
  plugins: [],
}
