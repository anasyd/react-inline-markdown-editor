
# react-inline-markdown-editor

A small React component that renders Markdown safely and lets you edit only the active line (Obsidian-style live preview). The rest of the document stays rendered while the selected line becomes a raw Markdown input.

## Features
- Inline, per-line editing with seamless focus and arrow-key navigation
- Safe by default: HTML disabled unless you opt-in (with sanitization)
- GitHub Flavored Markdown (GFM): tables, strikethrough, task lists
- Bring your own styles (Tailwind-friendly). Empty lines are supported and clickable

## Install
```bash
npm i react-inline-markdown-editor
```

Peer deps: `react` and `react-dom` (>= 18).

## Quick start
```tsx
import React from "react";
import { InlineMarkdownEditor } from "react-inline-markdown-editor";

export default function App() {
  const [value, setValue] = React.useState(`# Heading 1\n## Heading 2\n- item`);
  return (
    <InlineMarkdownEditor
      value={value}
      onChange={setValue}
      className="rounded-xl border-2 border-slate-300 bg-slate-50 p-4"
      previewClassName="prose prose-slate max-w-none"
      activeLineClassName="rounded-md bg-white px-3 py-2 shadow-sm focus-visible:ring-2 focus-visible:ring-blue-500"
      // allowHtml // optional; see Security
    />
  );
}
```

## Props
```ts
export type InlineMarkdownEditorProps = {
  value: string;
  onChange: (next: string) => void;

  /** Safe by default. If true, raw HTML is parsed & sanitized. */
  allowHtml?: boolean;
  /** Provide a custom sanitize schema (set to null to skip sanitization when allowHtml is true). */
  sanitizeSchema?: import("hast-util-sanitize").Schema | null;

  /** Root container */
  className?: string;
  style?: React.CSSProperties;

  /** Rendered preview container (defaults include `prose`) */
  previewClassName?: string;
  /** Editable line classes. No border by default so you can style freely. */
  activeLineClassName?: string;

  /** Per-line class resolver for both editing and non-editing lines */
  lineClassName?: (lineIndex: number, isEditing: boolean) => string | undefined;

  /** Pass-through to react-markdown's components */
  components?: import("react-markdown").Components;
  /** Optional heading class helper */
  headingClassName?: (level: 1 | 2 | 3 | 4 | 5 | 6) => string | undefined;
};
```

## Keyboard behavior
- ArrowUp / ArrowDown: move the active line, caret stays in the same column when possible
- Enter: split the current line at the caret and focus the new line
- Backspace at column 0: merge with previous line; caret lands at the join point
- Delete at end of line: merge with next line

## Security
- By default, HTML inside Markdown is treated as plain text (safest mode).
- If you set `allowHtml`, the component adds `rehype-raw` and `rehype-sanitize` under the hood to parse and sanitize HTML. You can pass a custom `sanitizeSchema` to allow additional tags/attributes.

## Styling (Tailwind)
This library ships minimal default classes. You’re encouraged to provide your own via props.

- The preview area defaults to `prose prose-sm max-w-none`. If you use Tailwind’s Typography plugin, enable it in your app:
  ```ts
  // tailwind.config.{js,ts}
  plugins: [require('@tailwindcss/typography')]
  ```
- Because some default classes live inside this package (node_modules), include the package in Tailwind’s `content` so those classes aren’t purged in production builds:
  ```ts
  // tailwind.config.{js,ts}
  content: [
    './src/**/*.{ts,tsx}',
    './node_modules/react-inline-markdown-editor/dist/**/*.{js,mjs}',
  ]
  ```
- The editable line has no border by default. Add your own, e.g.:
  ```tsx
  <InlineMarkdownEditor
    activeLineClassName="rounded-md border border-blue-300 bg-white px-3 py-2 shadow-sm focus-visible:ring-2 focus-visible:ring-blue-500"
    // ...
  />
  ```

## Notes
- The editor is controlled: keep the full Markdown string in your state and pass it via `value`; changes come through `onChange`.
- Empty lines are supported and clickable. When empty, we render a tiny placeholder so it remains focusable.

## Build & publish (maintainers)
```bash
npm run build
npm publish --access public
```

## License
MIT
