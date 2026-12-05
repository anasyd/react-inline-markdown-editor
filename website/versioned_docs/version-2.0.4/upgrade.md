# Release history and upgrade steps

The 2.0 series introduced the CodeMirror editor. The 2.0.0 through 2.0.3 versions are Git tags. Install 2.0.4 from npm if you need to stay on the 2.0 API.

| Version | Editor changes |
| --- | --- |
| [2.0.0](https://github.com/anasyd/react-inline-markdown-editor/tree/v2.0.0) | Introduces CodeMirror, cursor-aware previews, and dark and light themes. |
| [2.0.1](https://github.com/anasyd/react-inline-markdown-editor/tree/v2.0.1) | Fixes ordering for decorations with the same starting position. |
| [2.0.2](https://github.com/anasyd/react-inline-markdown-editor/tree/v2.0.2) | Fixes vertical cursor movement around hidden syntax markers. |
| [2.0.3](https://github.com/anasyd/react-inline-markdown-editor/tree/v2.0.3) | Refreshes decorations as parsing progresses and renders bullet markers inline. |
| [2.0.4](https://github.com/anasyd/react-inline-markdown-editor/tree/v2.0.4) | Publishes the 2.0 API to npm with the editor screenshot and updated package documentation. |

## Upgrade to 2.1.1

```bash
npm install react-inline-markdown-editor@2.1.1
```

Keep the existing props on your editor. Use the version selector to open the latest guide for toolbar controls, image uploads, and placeholders.
