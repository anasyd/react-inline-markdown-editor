# Upgrade from 1.0.2

Version 2 replaces the per-line input and preview with one CodeMirror editor. The document remains a Markdown string, so you can keep your saved content.

1. Install the npm release.

   ```bash
   npm install react-inline-markdown-editor@2.1.1
   ```

2. Keep `value`, `onChange`, `className`, and `style`.
3. Remove `previewClassName`, `activeLineClassName`, `lineClassName`, and `headingClassName`. Set `theme` and `height` to fit your layout.
4. Remove `components`, `allowHtml`, and `sanitizeSchema`. If your app needs custom HTML rendering, do it where the saved Markdown is displayed.
5. Test keyboard movement and indentation in your app. Version 2 uses the CodeMirror keymap.

Choose **2.1.1 (latest)** in the version selector for the new component API and quick start.
