# react-inline-markdown-editor

A controlled React Markdown editor with inline preview, powered by CodeMirror 6. Markdown markers appear on the active line so you can edit the source in place.

[![npm version](https://img.shields.io/npm/v/react-inline-markdown-editor)](https://www.npmjs.com/package/react-inline-markdown-editor)
[![Monthly downloads](https://img.shields.io/npm/dm/react-inline-markdown-editor)](https://www.npmjs.com/package/react-inline-markdown-editor)
[![CI](https://github.com/anasyd/react-inline-markdown-editor/actions/workflows/ci.yml/badge.svg)](https://github.com/anasyd/react-inline-markdown-editor/actions/workflows/ci.yml)
[![Package bundle budget](https://img.shields.io/badge/bundle_budget-6_kB_per_entry-5865f2)](https://github.com/anasyd/react-inline-markdown-editor/blob/main/package/.size-limit.json)
[![MIT license](https://img.shields.io/npm/l/react-inline-markdown-editor)](https://github.com/anasyd/react-inline-markdown-editor/blob/main/LICENSE)

[Documentation](https://anasyd.github.io/react-inline-markdown-editor/) · [Live demo](https://www.anasyd.com/MD) · [npm package](https://www.npmjs.com/package/react-inline-markdown-editor) · [Releases](https://github.com/anasyd/react-inline-markdown-editor/releases) · [Changelog](https://github.com/anasyd/react-inline-markdown-editor/blob/main/package/CHANGELOG.md)

![Dark editor showing formatted headings, lists, and inline Markdown](https://raw.githubusercontent.com/anasyd/react-inline-markdown-editor/main/assets/screenshot.png)

- Preview headings, emphasis, links, images, lists, quotes, and code as you type.
- Enable a formatting toolbar and connect your own image upload handler.
- Switch between dark and light themes while keeping editor focus and content.

## Install

```sh
npm install react-inline-markdown-editor
```

Requires React and React DOM 18 or later. The CodeMirror packages install automatically as dependencies.

## Quick start

```tsx
"use client";

import { useState } from "react";
import { InlineMarkdownEditor } from "react-inline-markdown-editor";

export default function App() {
  const [markdown, setMarkdown] = useState("# Notes\n\nWrite **Markdown** here.");

  return (
    <InlineMarkdownEditor
      value={markdown}
      onChange={setMarkdown}
      height="320px"
      placeholder="Write a note…"
      toolbar
    />
  );
}
```

In a Next.js App Router project using 2.1.0, keep the `"use client"` directive on the file that wraps the editor.

## Props

| Prop | Type | Behavior |
| --- | --- | --- |
| `value` | `string` | Current Markdown document. |
| `onChange` | `(next: string) => void` | Receives the full document after an edit. |
| `theme` | `"dark" \| "light"` | Defaults to `"dark"`. Can change at runtime. |
| `toolbar` | `boolean` | Shows formatting controls above the editor. Defaults to `false`. |
| `onImageUpload` | `(file: File) => Promise<string>` | Adds an image button when the toolbar is enabled. Return the uploaded image URL to insert it as Markdown. |
| `placeholder` | `string` | Text shown when the document is empty. Set it when mounting the editor. |
| `height` | `string` | CSS height of the editor area. Defaults to `"100%"`. |
| `className` | `string` | Class on the outer container. |
| `style` | `React.CSSProperties` | Inline styles on the outer container. |

The editor uses CodeMirror's standard editing keymaps, including undo, redo, and Tab to indent. Raw HTML remains editable text. If your app renders the saved Markdown as HTML elsewhere, sanitize the generated HTML there.

## Contributing

See [CONTRIBUTING.md](https://github.com/anasyd/react-inline-markdown-editor/blob/main/CONTRIBUTING.md) for setup and [SECURITY.md](https://github.com/anasyd/react-inline-markdown-editor/blob/main/SECURITY.md) for private vulnerability reporting.

## License

[MIT](https://github.com/anasyd/react-inline-markdown-editor/blob/main/LICENSE)
