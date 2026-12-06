# react-inline-markdown-editor

## 2.1.2

### Patch Changes

- 5427cd5: Apply parent-transformed values and external resets without firing a duplicate onChange callback.

## 2.1.1

### Patch Changes

- 857fe80: Preserve the React client directive in both package entry points and resolve the correct TypeScript declarations for ESM and CommonJS consumers.

## 2.1.0

- Added the optional formatting toolbar, custom image uploads, and empty-document placeholder.
- Added inline image previews when the cursor is off the image's line.

## 2.0.1 through 2.0.4

- Corrected decoration ordering and vertical cursor movement around hidden Markdown markers.
- Updated decorations as parsing progresses and rendered bullet list markers inline.

## 2.0.0

- Rebuilt the React editor around CodeMirror 6 with a controlled Markdown value.
- Added cursor-aware Markdown previews and switchable dark and light themes.
