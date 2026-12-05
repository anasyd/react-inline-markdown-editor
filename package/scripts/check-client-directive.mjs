import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const entry of ["index.mjs", "index.cjs"]) {
  const path = new URL(`../dist/${entry}`, import.meta.url);
  assert.ok(
    readFileSync(path, "utf8").startsWith('"use client";'),
    `dist/${entry} must start with the React client directive`,
  );
}
