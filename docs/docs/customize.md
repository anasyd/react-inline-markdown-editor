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

## Match your app’s theme

Pass `theme="light"` or `theme="dark"`. The default is dark. If your app already tracks its appearance in state, pass that choice down as a prop. Changing it updates the editor and toolbar while preserving the document and keyboard focus.

## Size the editing area

Use a CSS length such as `20rem` for a fixed writing area, or a viewport-relative length such as `50vh` for an editor that follows the window size. Long documents scroll inside the area. The toolbar sits above it and adds to the component’s total height.

For percentage heights, give the outer container a definite height. Here the wrapper is 24rem tall and the editor fills it:

```jsx
<InlineMarkdownEditor
  value={markdown}
  onChange={setMarkdown}
  style={{ height: "24rem" }}
  height="100%"
/>
```

`style` and `className` apply to the wrapper around both the toolbar and the editor. Use them for layout properties such as width, margin, or a surrounding border.

## Prompt the writer

Set `placeholder` when the component mounts. Choose an instruction such as “Write a release note…” for an empty editor. To provide editable starter text that users can save, initialize `value` with that text instead.

For selection behavior and multiline commands, see [Format text with the toolbar](./toolbar.md). For all prop types and defaults, see the [component API](./api.md).
