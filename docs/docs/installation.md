# Installation

This guide adds an editable Markdown note to an existing React app. Use React and React DOM 18 or later.

## Install the package

From the directory containing your app’s `package.json`, run the command for your package manager. The package includes its editor styles and pulls in CodeMirror as a dependency.

**npm**

```bash
npm install react-inline-markdown-editor@2.1.2
```

**pnpm**

```bash
pnpm add react-inline-markdown-editor@2.1.2
```

**Yarn**

```bash
yarn add react-inline-markdown-editor@2.1.2
```

## Create a note editor

Create `NotesEditor.jsx` next to the page where you want to use it. In a TypeScript project, use `NotesEditor.tsx`. The first line marks the component as a client component for Next.js App Router.

```jsx
"use client";

import { useState } from "react";
import { InlineMarkdownEditor } from "react-inline-markdown-editor";

export default function NotesEditor() {
  const [markdown, setMarkdown] = useState("# Notes\n\nWrite **Markdown** here.");

  return (
    <>
      <InlineMarkdownEditor
        value={markdown}
        onChange={setMarkdown}
        height="320px"
      />
      <details>
        <summary>Markdown source</summary>
        <pre>{markdown}</pre>
      </details>
    </>
  );
}
```

## Render it on a page

Import the component in your app’s page and place it where the editor should appear. For example, a Vite app can render it from `src/App.jsx`, and a Next.js App Router project can render it from `app/page.tsx`.

```jsx
import NotesEditor from "./NotesEditor";

export default function Page() {
  return <NotesEditor />;
}
```

## Check your first edit

Open the page and change the first line to `# Shopping list`. Move the cursor to the paragraph below. The first line now displays as a heading. Expand **Markdown source** and check that it still reads `# Shopping list`, including the marker.

`onChange` receives the complete Markdown string. The example keeps it in React state for the lifetime of the component. To keep a note after a reload, save that string in your app’s storage and load it as the initial value.

Next, [enable the formatting toolbar or change the theme](./customize.md).
