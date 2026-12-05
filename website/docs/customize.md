# Customize the editor

Set the theme, height, and placeholder when you embed the editor. Enable the toolbar to give readers buttons for bold, italic, links, lists, quotes, and inline code.

```tsx
"use client";

import { useState } from "react";
import { InlineMarkdownEditor } from "react-inline-markdown-editor";

export default function DraftEditor() {
  const [markdown, setMarkdown] = useState("");

  return (
    <InlineMarkdownEditor
      value={markdown}
      onChange={setMarkdown}
      theme="light"
      height="20rem"
      placeholder="Write a draft…"
      toolbar
    />
  );
}
```

The example opens an empty, light editor with a toolbar. The placeholder disappears as you type.

You can change `theme` while the editor is mounted. Set `placeholder` when the editor mounts. If you use a percentage for `height`, give its parent an explicit height so the browser can resolve the percentage. The toolbar sits above the editor area.

See the [component props](./api.md) for defaults and types.
