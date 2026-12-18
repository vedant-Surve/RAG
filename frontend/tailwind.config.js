/** @type {import('tailwindcss').Config} */
import typography from "@tailwindcss/typography";
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 50: "#f6f7f8", 100: "#eceef0", 200: "#d9dde1", 300: "#b9c0c7", 500: "#6b7681", 700: "#363e46", 900: "#1a1f24" },
        accent: { 50: "#eef7f6", 100: "#d5ece9", 600: "#1d7f78", 700: "#17655f" },
      },
    },
  },
  plugins: [typography],
};
