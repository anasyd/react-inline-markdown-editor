import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./node_modules/react-inline-markdown-editor/dist/**/*.{js,mjs}",
  ],
  theme: { extend: {} },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
