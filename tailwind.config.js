/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        parchment: "#f7f1e3",
        graphite: "#2f3542",
        accent: "#ff6b6b"
      },
      fontFamily: {
        sketch: ["'Courier New'", "monospace"]
      }
    }
  },
  plugins: []
};
