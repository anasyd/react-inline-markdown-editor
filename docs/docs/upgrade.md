# Upgrade to 2.1.2

Version 2.1.2 updates the editor when your app resets or transforms its controlled value. These updates no longer trigger a duplicate `onChange` callback.

## From 2.1.0 or 2.1.1

Install the patch release with your existing props. Version 2.1.1 preserves the React client directive in the ESM and CommonJS entry points and provides TypeScript declarations for both module formats. It keeps the component props from 2.1.0.

```bash
npm install react-inline-markdown-editor@2.1.2
```

## From 2.0.x

Keep your existing `value`, `onChange`, and layout props. Starting in 2.1.0, you can [enable the toolbar or add a placeholder](./customize.md) and [connect image uploads](./upload-images.md). Image references can also preview inline when the cursor leaves the line.

## From the 1.0.2 source snapshot

1. Keep `value` and `onChange` to preserve the controlled Markdown state. You can keep the outer `className` and `style`.
2. Remove `previewClassName`, `activeLineClassName`, `lineClassName`, and `headingClassName`. Choose a built-in `theme` and set the editor `height`.
3. Remove `components`, `allowHtml`, and `sanitizeSchema`. CodeMirror previews Markdown in the editor. If you need custom React renderers or HTML output, handle that in a separate renderer.
4. Check your app's keyboard interactions with the CodeMirror keymap. Tab now indents inside the editor.

Review the [component API](./api.md) for the full prop list.
