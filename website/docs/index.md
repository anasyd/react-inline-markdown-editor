---
title: Get started
slug: /
---

Add a Markdown editor to a React app. The editor shows Markdown syntax on the active line and previews formatting on the surrounding lines.

## Quick start

Use an existing app with React and React DOM 18 or later. These steps use version 2.1.1.

1. Install the package. npm installs the CodeMirror dependencies with it.

   ```bash
   npm install react-inline-markdown-editor@2.1.1
   ```

2. Add this component and render it in your app. Keep the client directive if you use Next.js App Router.

   ```tsx
   "use client";

   import { useState } from "react";
   import { InlineMarkdownEditor } from "react-inline-markdown-editor";

   export default function NotesEditor() {
     const [markdown, setMarkdown] = useState("# Notes\n\nWrite **Markdown** here.");

     return (
       <InlineMarkdownEditor
         value={markdown}
         onChange={setMarkdown}
         height="320px"
       />
     );
   }
   ```

3. Place the cursor on the heading, then move down to the paragraph. The heading marker appears while you edit the heading. When you leave the line, the editor previews it as a heading.

The state contains the complete Markdown string. Save it wherever your app stores drafts.

- [Set a theme, height, placeholder, and toolbar](./customize.md)
- [Connect image uploads](./upload-images.md)
- [Look up component props](./api.md)
- [Check release differences and upgrade steps](./upgrade.md)
