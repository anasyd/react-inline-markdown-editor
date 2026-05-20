# Obsidian-Like Markdown Editor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite `react-inline-markdown-editor-lite` on CodeMirror 6 to produce an exact Obsidian-style editing experience — cursor-aware syntax decoration, proper block rendering, and dual dark/light themes — while keeping the `value`/`onChange` React API unchanged.

**Architecture:** A React component mounts a CodeMirror 6 `EditorView` and keeps it in sync with controlled `value`/`onChange` props. A custom `ViewPlugin` (`decorations.ts`) walks the lezer-markdown syntax tree on every cursor move and builds a `DecorationSet` that hides syntax markers (`**`, `*`, `` ` ``, `# `, `[](url)`) when the cursor is outside them — exactly as Obsidian does. A `Compartment` handles live dark/light theme switching without remounting the editor.

**Tech Stack:** CodeMirror 6 (`@codemirror/view`, `@codemirror/state`, `@codemirror/lang-markdown`, `@codemirror/language`, `@codemirror/commands`), React 18+, TypeScript, tsup (CM6 is external — not bundled, but installed transitively via `dependencies`).

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `src/theme-dark.ts` | Create | Obsidian dark colours (Catppuccin Mocha palette) |
| `src/theme-light.ts` | Create | Obsidian light colours |
| `src/decorations.ts` | Create | `ViewPlugin` — hides/shows syntax markers based on cursor position |
| `src/editor.ts` | Create | Assembles CM6 extensions + `Compartment` for theming |
| `src/InlineMarkdownEditor.tsx` | Rewrite | React wrapper: mounts view, syncs props, exposes `theme` prop |
| `src/index.ts` | Update | Re-export updated `InlineMarkdownEditorProps` type |
| `package.json` | Update | Add CM6 deps, remove old markdown deps, add `react` devDep |
| `tsup.config.ts` | Modify | Add CM6 packages to `external` so they are not bundled into dist |

---

## Task 1: Install CodeMirror 6 and remove old markdown dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Remove old dependencies**

```bash
cd "/Volumes/New Volume/Projects/react-inline-markdown-editor-lite"
npm remove react-markdown remark-gfm remark-breaks rehype-raw rehype-sanitize hast-util-sanitize
```

Expected output: 6 packages removed.

- [ ] **Step 2: Add CodeMirror 6 packages**

```bash
npm install @codemirror/view @codemirror/state @codemirror/lang-markdown @codemirror/language @codemirror/commands
```

These will be bundled into the dist (they are NOT in `external` in tsup.config.ts, which is correct — consumers of this library should not need to install CM6 themselves).

- [ ] **Step 3: Add React types for development**

```bash
npm install --save-dev react react-dom @types/react @types/react-dom
```

These are devDeps only — `react` and `react-dom` remain peerDependencies. tsup marks them as external so they are not bundled.

- [ ] **Step 4: Mark CM6 as external in tsup so it is not bundled**

Open `tsup.config.ts` and update the `external` array:

```typescript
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
```

CM6 stays in `dependencies` (npm installs it automatically for consumers) — it just won't be inlined into your dist. This keeps your bundle at ~5-10 KB instead of ~300 KB, and prevents double-bundling for consumers who already use CM6.

- [ ] **Step 5: Verify install**

```bash
ls node_modules/@codemirror
```

Expected: `commands  lang-markdown  language  state  view` (and their deps like `@lezer/markdown`).

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json tsup.config.ts
git commit -m "chore: replace react-markdown stack with codemirror 6 (external)"
```

---

## Task 2: Create dark theme (`src/theme-dark.ts`)

Obsidian dark = Catppuccin Mocha palette. All markdown styles use class names prefixed `ob-` to avoid collisions.

**Files:**
- Create: `src/theme-dark.ts`

- [ ] **Step 1: Create the file**

```typescript
// src/theme-dark.ts
import { EditorView } from "@codemirror/view";
import { Extension } from "@codemirror/state";

export const darkTheme: Extension = EditorView.theme(
  {
    "&": {
      backgroundColor: "#1e1e2e",
      color: "#cdd6f4",
      fontFamily:
        "'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      fontSize: "16px",
      lineHeight: "1.7",
      height: "100%",
    },
    ".cm-scroller": { overflow: "auto" },
    ".cm-content": {
      padding: "24px 32px",
      caretColor: "#cdd6f4",
      maxWidth: "800px",
      margin: "0 auto",
    },
    ".cm-focused": { outline: "none" },
    ".cm-line": { padding: "1px 0" },
    ".cm-cursor": { borderLeftColor: "#cdd6f4", borderLeftWidth: "2px" },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "#313244 !important",
    },
    // Headings
    ".ob-h1": {
      color: "#cba6f7",
      fontSize: "2em",
      fontWeight: "700",
      lineHeight: "1.3",
      marginBottom: "4px",
    },
    ".ob-h2": {
      color: "#cba6f7",
      fontSize: "1.5em",
      fontWeight: "700",
      lineHeight: "1.3",
    },
    ".ob-h3": {
      color: "#cba6f7",
      fontSize: "1.25em",
      fontWeight: "700",
      lineHeight: "1.3",
    },
    ".ob-h4": { color: "#cba6f7", fontSize: "1.1em", fontWeight: "700" },
    ".ob-h5": { color: "#cba6f7", fontWeight: "700" },
    ".ob-h6": { color: "#a6adc8", fontWeight: "700" },
    // Inline formatting
    ".ob-bold": { fontWeight: "700", color: "#cdd6f4" },
    ".ob-italic": { fontStyle: "italic", color: "#cdd6f4" },
    ".ob-strikethrough": { textDecoration: "line-through", color: "#6c7086" },
    ".ob-code": {
      color: "#f38ba8",
      backgroundColor: "#313244",
      borderRadius: "4px",
      padding: "1px 5px",
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontSize: "0.9em",
    },
    ".ob-link": { color: "#89b4fa", textDecoration: "underline", cursor: "pointer" },
    ".ob-link-text": { color: "#89b4fa" },
    // Syntax markers (shown dimmed when cursor is active in the span)
    ".ob-syntax": { color: "#45475a", opacity: "0.7" },
    // Blockquote
    ".ob-blockquote": {
      borderLeft: "3px solid #585b70",
      paddingLeft: "16px",
      color: "#9399b2",
      fontStyle: "italic",
    },
    ".ob-blockquote-mark": { color: "#45475a" },
    // List markers
    ".ob-list-mark": { color: "#89b4fa", fontWeight: "600" },
    // Horizontal rule
    ".ob-hr": { color: "#45475a", letterSpacing: "4px" },
    // Code block (fenced)
    ".ob-code-block": {
      backgroundColor: "#181825",
      borderRadius: "6px",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: "0.9em",
      color: "#cdd6f4",
    },
    ".ob-fence-mark": { color: "#45475a" },
    ".ob-code-info": { color: "#a6e3a1", fontSize: "0.8em" },
    // Image alt text
    ".ob-image": { color: "#f9e2af" },
  },
  { dark: true }
);
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
cd "/Volumes/New Volume/Projects/react-inline-markdown-editor-lite"
npx tsc --noEmit
```

Expected: No errors (only the files that don't exist yet may cause missing module errors — those will resolve as tasks complete).

---

## Task 3: Create light theme (`src/theme-light.ts`)

**Files:**
- Create: `src/theme-light.ts`

- [ ] **Step 1: Create the file**

```typescript
// src/theme-light.ts
import { EditorView } from "@codemirror/view";
import { Extension } from "@codemirror/state";

export const lightTheme: Extension = EditorView.theme(
  {
    "&": {
      backgroundColor: "#fafafa",
      color: "#1a1a1a",
      fontFamily:
        "'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      fontSize: "16px",
      lineHeight: "1.7",
      height: "100%",
    },
    ".cm-scroller": { overflow: "auto" },
    ".cm-content": {
      padding: "24px 32px",
      caretColor: "#1a1a1a",
      maxWidth: "800px",
      margin: "0 auto",
    },
    ".cm-focused": { outline: "none" },
    ".cm-line": { padding: "1px 0" },
    ".cm-cursor": { borderLeftColor: "#1a1a1a", borderLeftWidth: "2px" },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "#e5e7eb !important",
    },
    // Headings
    ".ob-h1": {
      color: "#7c3aed",
      fontSize: "2em",
      fontWeight: "700",
      lineHeight: "1.3",
      marginBottom: "4px",
    },
    ".ob-h2": { color: "#7c3aed", fontSize: "1.5em", fontWeight: "700", lineHeight: "1.3" },
    ".ob-h3": { color: "#7c3aed", fontSize: "1.25em", fontWeight: "700", lineHeight: "1.3" },
    ".ob-h4": { color: "#7c3aed", fontSize: "1.1em", fontWeight: "700" },
    ".ob-h5": { color: "#7c3aed", fontWeight: "700" },
    ".ob-h6": { color: "#9333ea", fontWeight: "700" },
    // Inline formatting
    ".ob-bold": { fontWeight: "700", color: "#1a1a1a" },
    ".ob-italic": { fontStyle: "italic", color: "#1a1a1a" },
    ".ob-strikethrough": { textDecoration: "line-through", color: "#9ca3af" },
    ".ob-code": {
      color: "#dc2626",
      backgroundColor: "#f3f4f6",
      borderRadius: "4px",
      padding: "1px 5px",
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontSize: "0.9em",
    },
    ".ob-link": { color: "#2563eb", textDecoration: "underline", cursor: "pointer" },
    ".ob-link-text": { color: "#2563eb" },
    // Syntax markers (dimmed when cursor is in span)
    ".ob-syntax": { color: "#d1d5db", opacity: "0.9" },
    // Blockquote
    ".ob-blockquote": {
      borderLeft: "3px solid #d1d5db",
      paddingLeft: "16px",
      color: "#6b7280",
      fontStyle: "italic",
    },
    ".ob-blockquote-mark": { color: "#d1d5db" },
    // List markers
    ".ob-list-mark": { color: "#2563eb", fontWeight: "600" },
    // Horizontal rule
    ".ob-hr": { color: "#d1d5db", letterSpacing: "4px" },
    // Code block (fenced)
    ".ob-code-block": {
      backgroundColor: "#f3f4f6",
      borderRadius: "6px",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: "0.9em",
      color: "#1a1a1a",
    },
    ".ob-fence-mark": { color: "#d1d5db" },
    ".ob-code-info": { color: "#16a34a", fontSize: "0.8em" },
    // Image
    ".ob-image": { color: "#d97706" },
  },
  { dark: false }
);
```

- [ ] **Step 2: Commit**

```bash
git add src/theme-dark.ts src/theme-light.ts
git commit -m "feat: add obsidian dark and light cm6 themes"
```

---

## Task 4: Create the decoration plugin (`src/decorations.ts`)

This is the core of the Obsidian feel. A `ViewPlugin` walks the syntax tree on every cursor move and builds a `DecorationSet` that hides syntax markers when the cursor is away from them.

**Files:**
- Create: `src/decorations.ts`

> **Node name reference:** Lezer-markdown node names used below. If you encounter unexpected behaviour, inspect the tree with:
> ```typescript
> import { syntaxTree } from "@codemirror/language";
> syntaxTree(view.state).cursor().iterate(n => console.log(n.name, n.from, n.to));
> ```
> The [lezer-markdown playground](https://lezer.codemirror.net/) is also useful.

- [ ] **Step 1: Create `src/decorations.ts`**

```typescript
// src/decorations.ts
import {
  ViewPlugin,
  DecorationSet,
  Decoration,
  ViewUpdate,
  WidgetType,
  EditorView,
} from "@codemirror/view";
import { syntaxTree } from "@codemirror/language";
import { RangeSetBuilder, EditorState } from "@codemirror/state";

// Zero-width invisible span — used to replace hidden syntax markers
class HideWidget extends WidgetType {
  toDOM(): HTMLElement {
    const s = document.createElement("span");
    s.style.display = "none";
    return s;
  }
  eq(): boolean {
    return true;
  }
  ignoreEvent(): boolean {
    return false;
  }
}

const HIDE = Decoration.replace({ widget: new HideWidget() });

type DecoEntry = { from: number; to: number; deco: Decoration };

function isCursorInRange(state: EditorState, from: number, to: number): boolean {
  for (const range of state.selection.ranges) {
    if (range.from >= from && range.to <= to) return true;
    if (range.from <= to && range.to >= from) return true;
  }
  return false;
}

function isCursorOnLine(state: EditorState, from: number): boolean {
  const line = state.doc.lineAt(from);
  for (const range of state.selection.ranges) {
    if (range.from >= line.from && range.from <= line.to) return true;
  }
  return false;
}

function buildDecorations(view: EditorView): DecorationSet {
  const { state } = view;
  const entries: DecoEntry[] = [];

  const add = (from: number, to: number, deco: Decoration) => {
    if (from < to) entries.push({ from, to, deco });
  };

  const mark = (cls: string) => Decoration.mark({ class: cls });

  syntaxTree(state).cursor().iterate((node) => {
    const { name, from, to } = node;

    // ── ATX Headings ──────────────────────────────────────────────────────
    // Level derived from node name: ATXHeading1 → h1, etc.
    if (/^ATXHeading[1-6]$/.test(name)) {
      const level = name.slice(-1); // "1"–"6"
      add(from, to, mark(`ob-h${level}`));
    }

    // HeaderMark = the leading `# ` characters in ATX headings
    if (name === "HeaderMark") {
      if (isCursorOnLine(state, from)) {
        add(from, to, mark("ob-syntax")); // show dimmed
      } else {
        add(from, to, HIDE); // hide when cursor is elsewhere
      }
    }

    // ── Strong emphasis (bold): **text** or __text__ ───────────────────
    if (name === "StrongEmphasis") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-bold"));
      }
    }

    // ── Emphasis (italic): *text* or _text_ ────────────────────────────
    if (name === "Emphasis") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-italic"));
      }
    }

    // EmphasisMark = ** / * / __ / _ markers (shared by bold and italic)
    if (name === "EmphasisMark") {
      const parentFrom = node.node.parent?.from ?? from;
      const parentTo = node.node.parent?.to ?? to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax")); // show dimmed
      } else {
        add(from, to, HIDE); // hide
      }
    }

    // ── Strikethrough: ~~text~~ (GFM) ─────────────────────────────────
    if (name === "Strikethrough") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-strikethrough"));
      }
    }
    if (name === "StrikethroughMark") {
      const parentFrom = node.node.parent?.from ?? from;
      const parentTo = node.node.parent?.to ?? to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }

    // ── Inline code: `code` ───────────────────────────────────────────
    if (name === "InlineCode") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-code"));
      }
    }
    // CodeMark inside InlineCode = the backtick(s)
    if (name === "CodeMark" && node.node.parent?.name === "InlineCode") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }

    // ── Links: [text](url) ────────────────────────────────────────────
    if (name === "Link") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-link"));
      }
    }
    // LinkMark = [ ] ( ) characters in links
    if (name === "LinkMark" && node.node.parent?.name === "Link") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }
    // URL inside Link (the url part) — hide when cursor away
    if (name === "URL" && node.node.parent?.name === "Link") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (!isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, HIDE);
      } else {
        add(from, to, mark("ob-syntax"));
      }
    }

    // ── Images: ![alt](url) ──────────────────────────────────────────
    if (name === "Image") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-image"));
      }
    }
    if (name === "LinkMark" && node.node.parent?.name === "Image") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }
    if (name === "URL" && node.node.parent?.name === "Image") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (!isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, HIDE);
      } else {
        add(from, to, mark("ob-syntax"));
      }
    }

    // ── Blockquote ────────────────────────────────────────────────────
    if (name === "Blockquote") {
      add(from, to, mark("ob-blockquote"));
    }
    if (name === "BlockquoteMark") {
      if (isCursorOnLine(state, from)) {
        add(from, to, mark("ob-blockquote-mark"));
      } else {
        add(from, to, mark("ob-blockquote-mark")); // always show `>` but styled
      }
    }

    // ── List markers ─────────────────────────────────────────────────
    if (name === "ListMark") {
      add(from, to, mark("ob-list-mark")); // always visible, just colored
    }

    // ── Fenced code blocks ───────────────────────────────────────────
    if (name === "FencedCode") {
      add(from, to, mark("ob-code-block"));
    }
    // CodeMark inside FencedCode = the ``` or ~~~ fence lines
    if (name === "CodeMark" && node.node.parent?.name === "FencedCode") {
      add(from, to, mark("ob-fence-mark"));
    }
    // CodeInfo = language specifier after opening fence
    if (name === "CodeInfo") {
      add(from, to, mark("ob-code-info"));
    }

    // ── Horizontal rule ──────────────────────────────────────────────
    if (name === "HorizontalRule") {
      add(from, to, mark("ob-hr"));
    }
  });

  // Sort by from ASC, then to DESC (outer spans before inner for same start)
  entries.sort((a, b) =>
    a.from !== b.from ? a.from - b.from : b.to - a.to
  );

  const builder = new RangeSetBuilder<Decoration>();
  for (const { from, to, deco } of entries) {
    builder.add(from, to, deco);
  }
  return builder.finish();
}

export const obsidianDecorations = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = buildDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.selectionSet || update.viewportChanged) {
        this.decorations = buildDecorations(update.view);
      }
    }
  },
  { decorations: (instance) => instance.decorations }
);
```

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: No errors in `decorations.ts`.

- [ ] **Step 3: Commit**

```bash
git add src/decorations.ts
git commit -m "feat: add obsidian-style cursor-aware decoration plugin"
```

---

## Task 5: Create editor extensions builder (`src/editor.ts`)

Assembles all CM6 extensions. Uses a `Compartment` so the theme can be swapped at runtime without destroying/recreating the editor.

**Files:**
- Create: `src/editor.ts`

- [ ] **Step 1: Create the file**

```typescript
// src/editor.ts
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { history, defaultKeymap, historyKeymap, indentWithTab } from "@codemirror/commands";
import { EditorView, keymap, drawSelection, dropCursor, rectangularSelection, crosshairCursor } from "@codemirror/view";
import { EditorState, Extension, Compartment } from "@codemirror/state";
import { obsidianDecorations } from "./decorations";
import { darkTheme } from "./theme-dark";
import { lightTheme } from "./theme-light";

export const themeCompartment = new Compartment();

export function getThemeExtension(theme: "dark" | "light"): Extension {
  return theme === "dark" ? darkTheme : lightTheme;
}

export function buildExtensions(theme: "dark" | "light"): Extension[] {
  return [
    // Markdown language with GFM extensions
    markdown({ base: markdownLanguage }),

    // Undo/redo history
    history(),

    // Keyboard shortcuts: standard editing + history shortcuts
    keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),

    // Line wrapping (Obsidian wraps lines)
    EditorView.lineWrapping,

    // Spell check
    EditorView.contentAttributes.of({ spellcheck: "true" }),

    // Selection and cursor rendering
    drawSelection(),
    dropCursor(),

    // Allow rectangular selection with Alt+drag
    rectangularSelection(),
    crosshairCursor(),

    // Our Obsidian decoration plugin
    obsidianDecorations,

    // Theme via Compartment (swappable at runtime)
    themeCompartment.of(getThemeExtension(theme)),
  ];
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: No errors in `editor.ts`.

- [ ] **Step 3: Commit**

```bash
git add src/editor.ts
git commit -m "feat: add cm6 extensions builder with theme compartment"
```

---

## Task 6: Rewrite the React wrapper (`src/InlineMarkdownEditor.tsx`)

Full rewrite. Remove all the old line-by-line React state. Mount a CM6 `EditorView`, sync `value`/`onChange` as a controlled component, and switch themes via `Compartment.reconfigure()`.

**Files:**
- Modify: `src/InlineMarkdownEditor.tsx`

- [ ] **Step 1: Replace the entire file**

```typescript
// src/InlineMarkdownEditor.tsx
"use client";

import * as React from "react";
import { EditorView, ViewUpdate } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { buildExtensions, themeCompartment, getThemeExtension } from "./editor";

export type InlineMarkdownEditorProps = {
  /** Controlled markdown content */
  value: string;
  /** Called on every document change with the full new markdown string */
  onChange: (next: string) => void;
  /** Visual theme. Defaults to "dark". */
  theme?: "dark" | "light";
  /** Class applied to the outer container div */
  className?: string;
  /** Inline styles for the outer container div */
  style?: React.CSSProperties;
  /** Initial height. Defaults to "100%". Override with a px/vh value. */
  height?: string;
};

export const InlineMarkdownEditor: React.FC<InlineMarkdownEditorProps> = ({
  value,
  onChange,
  theme = "dark",
  className,
  style,
  height = "100%",
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const viewRef = React.useRef<EditorView | null>(null);

  // Keep onChange stable in a ref so the CM6 listener never goes stale
  const onChangeRef = React.useRef(onChange);
  React.useLayoutEffect(() => { onChangeRef.current = onChange; });

  // Flag: was the last doc change initiated from inside CM6?
  // Used to skip the value-sync effect when we already have the latest content.
  const skipNextSync = React.useRef(false);

  // ── Mount the editor once ────────────────────────────────────────────
  React.useEffect(() => {
    if (!containerRef.current) return;

    const updateListener = EditorView.updateListener.of((update: ViewUpdate) => {
      if (update.docChanged) {
        skipNextSync.current = true;
        onChangeRef.current(update.state.doc.toString());
      }
    });

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [...buildExtensions(theme), updateListener],
      }),
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally empty — mount once

  // ── Sync external value changes into CM6 ────────────────────────────
  React.useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    // Skip if CM6 itself caused this value change
    if (skipNextSync.current) {
      skipNextSync.current = false;
      return;
    }

    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
        // Don't push this onto the undo stack — it's an external change
        annotations: [],
      });
    }
  }, [value]);

  // ── Swap theme at runtime via Compartment (no remount needed) ────────
  React.useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartment.reconfigure(getThemeExtension(theme)),
    });
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ height, ...style }}
    />
  );
};
```

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add src/InlineMarkdownEditor.tsx
git commit -m "feat: rewrite editor as cm6 react wrapper with controlled value"
```

---

## Task 7: Update exports (`src/index.ts`)

**Files:**
- Modify: `src/index.ts`

- [ ] **Step 1: Update the barrel export**

```typescript
// src/index.ts
export { InlineMarkdownEditor } from "./InlineMarkdownEditor";
export type { InlineMarkdownEditorProps } from "./InlineMarkdownEditor";
```

No change needed if the file already looks like this — verify and move on.

---

## Task 8: Build and verify

- [ ] **Step 1: Run the build**

```bash
cd "/Volumes/New Volume/Projects/react-inline-markdown-editor-lite"
npm run build
```

Expected output:
```
dist/index.cjs    (< 15 KB — CM6 is external, not bundled)
dist/index.mjs
dist/index.d.ts
dist/index.d.mts
```

If the build fails with `Cannot find module '@codemirror/...'`, run `npm install` first.

- [ ] **Step 2: Smoke-test in browser**

Create a temporary `test.html` in the project root to manually verify the component:

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Editor Test</title>
  <style>body { margin: 0; height: 100vh; display: flex; flex-direction: column; }</style>
</head>
<body>
  <div id="root" style="flex:1"></div>
  <script type="module">
    // Use the built dist directly with a simple React setup (Vite or similar)
    // OR: create a minimal Next.js or Vite sandbox that imports from the dist
    // See manual testing notes below.
  </script>
</body>
</html>
```

**Manual test checklist:**
- [ ] `# Heading` → appears as large purple text when cursor is elsewhere; shows `# ` when cursor is on that line
- [ ] `**bold**` → markers hidden when cursor is outside span, shown dimmed when inside
- [ ] `*italic*` → same
- [ ] `` `code` `` → red text, background tint; backticks hidden when cursor outside
- [ ] `[link text](https://example.com)` → shows only "link text" in blue when cursor outside; full syntax when cursor inside
- [ ] `- list item` → bullet colored blue, line renders normally
- [ ] `` ```js\ncode\n``` `` → styled as code block
- [ ] `> blockquote` → left border, muted italic text
- [ ] Switching `theme` prop from `"dark"` to `"light"` → colours change without editor losing focus or content

- [ ] **Step 3: Commit the build output and clean up**

```bash
# Remove the temp test file if you created one
rm -f test.html
git add dist/ src/index.ts
git commit -m "feat: build obsidian-style cm6 editor v2.0.0"
```

- [ ] **Step 4: Bump version**

```bash
# Update package.json version from 1.0.2 → 2.0.0 (breaking API change: removed old props)
npm version major --no-git-tag-version
git add package.json package-lock.json
git commit -m "chore: bump to v2.0.0"
git tag v2.0.0
```

---

## Known gotchas

**RangeSetBuilder order constraint**
CM6's `RangeSetBuilder` requires decorations sorted by `from` ASC, then `to` DESC when `from` is equal. The sort in `buildDecorations` handles this. If you see a runtime error `Ranges must be added sorted by...`, the sort is wrong — add a `console.log` of `entries` to debug the ordering.

**`EmphasisMark` for both bold and italic**
Lezer uses `EmphasisMark` for both `*`/`_` (italic) and `**`/`__` (bold). The difference is the parent node name (`Emphasis` vs `StrongEmphasis`). The code checks `node.node.parent?.name` — if `.parent` is `null` (shouldn't happen), it falls back to not hiding.

**`CodeMark` naming collision**
Lezer uses `CodeMark` for both inline code backticks AND fenced code block fences. The parent check (`node.node.parent?.name === "InlineCode"` vs `"FencedCode"`) disambiguates them.

**CM6 and SSR (Next.js)**
The `"use client"` directive is already at the top of the file. CM6 touches `document` and `window` — it must never run on the server. The `useEffect` mount ensures this.

**Annotation on external value dispatch**
When syncing an external `value` change into CM6 via `view.dispatch({ changes: ... })`, we pass `annotations: []` to prevent the change from being pushed onto the undo stack. This matches how programmatic resets should feel to the user.

---

## Future TODOs (not in scope for this plan)

These features should each become their own plan:

- **Frontmatter** — detect `---` at line 0, render as a styled metadata card (grey box) when cursor is outside the block
- **Callouts** — `> [!NOTE] Title` / `> [!WARNING]` / `> [!TIP]` blocks with colour-coded icons and backgrounds matching Obsidian's callout colours
- **Wiki links** — `[[page name]]` — highlight as a special token (purple, no underline), emit an `onWikiLink` callback prop for the consumer to handle navigation
- **Tags** — `#tag` inline — highlight in teal/green, emit `onTagClick` callback
- **Math / LaTeX** — `$inline$` and `$$block$$` — render via KaTeX when cursor is outside, show raw syntax when inside
