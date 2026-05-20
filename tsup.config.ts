import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  minify: true,
  treeshake: true,
  splitting: false,
  target: "es2020",
  outDir: "dist",
  external: [
    "react",
    "react-dom",
    "@codemirror/view",
    "@codemirror/state",
    "@codemirror/lang-markdown",
    "@codemirror/language",
    "@codemirror/commands",
  ],
  outExtension({ format }) {
    return { js: format === "cjs" ? ".cjs" : ".mjs" };
  },
});
