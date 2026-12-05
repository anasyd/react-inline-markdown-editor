---
title: Get started
slug: /
---

Version 1.0.2 is an archived [Git source snapshot](https://github.com/anasyd/react-inline-markdown-editor/tree/4f91246f98fe6b8a57cb1490a3b4f94e8c234e72). Use this guide if you maintain a project that already uses this snapshot or need to reproduce it. npm lists releases starting at 2.0.4.

The editor renders Markdown with `react-markdown`. Click a line to edit its source while the other lines stay rendered.

## Quick start

1. Build and pack the snapshot from source.

   ```bash
   git clone https://github.com/anasyd/react-inline-markdown-editor.git
   cd react-inline-markdown-editor
   git checkout 4f91246f98fe6b8a57cb1490a3b4f94e8c234e72
   npm ci
   npm run build
   npm pack
   ```

2. In your React app, install the resulting tarball. This command assumes the source checkout and app are sibling directories. The app needs React and React DOM 18 or later.

   ```bash
   npm install ../react-inline-markdown-editor/react-inline-markdown-editor-1.0.2.tgz
   ```

3. Render the editor and click the heading to edit its Markdown source.

   ```tsx
   import { useState } from "react";
   import { InlineMarkdownEditor } from "react-inline-markdown-editor";

   export default function NotesEditor() {
     const [markdown, setMarkdown] = useState("# Notes\n\n- First item");

     return <InlineMarkdownEditor value={markdown} onChange={setMarkdown} />;
   }
   ```

See the [legacy component API](./api.md) for styling, rendering, and keyboard behavior.
