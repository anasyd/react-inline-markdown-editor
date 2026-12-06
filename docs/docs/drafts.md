# Save and restore a draft

`value` holds the entire Markdown document. Each local edit calls `onChange` with the new string. Update React state immediately so the editor and the surrounding UI share the same draft. You can save that string on a separate schedule or when someone clicks **Save draft**.

## Keep a draft across reloads

This component saves one note in the current browser. It reads storage after mounting, so you can use it in a Next.js client component as well as a client-rendered React app.

```jsx
"use client";

import { useEffect, useState } from "react";
import { InlineMarkdownEditor } from "react-inline-markdown-editor";

const draftKey = "notes:personal-draft";

export default function DraftEditor() {
  const [markdown, setMarkdown] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      setMarkdown(localStorage.getItem(draftKey) ?? "");
    } catch {
      setMarkdown("");
      setMessage("Browser storage is unavailable.");
    }
  }, []);

  if (markdown === null) return <p>Loading draft…</p>;

  function saveDraft() {
    try {
      localStorage.setItem(draftKey, markdown);
      setMessage("Draft saved in this browser.");
    } catch {
      setMessage("Could not save this draft in browser storage.");
    }
  }

  return (
    <>
      <InlineMarkdownEditor
        value={markdown}
        onChange={(next) => {
          setMarkdown(next);
          setMessage("");
        }}
        height="20rem"
      />
      <button type="button" onClick={saveDraft}>Save draft</button>
      <p role="status">{message}</p>
    </>
  );
}
```

Type a heading, save the draft, then reload the page. The heading should reappear. Each browser and origin has its own storage. For notes shared across devices, save the Markdown with your application’s backend and use a distinct identifier for each note.

## Load or reset content from the parent

Set the same state variable to the Markdown you loaded, or call `setMarkdown("")` to clear the editor. In 2.1.2 a parent-driven update replaces the displayed text without firing another `onChange`. If a reset should also clear a saved draft, update storage in your reset handler.
