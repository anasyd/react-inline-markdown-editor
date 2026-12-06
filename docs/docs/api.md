# Component API

The package exports the named component `InlineMarkdownEditor` and the TypeScript type `InlineMarkdownEditorProps`.

| Prop | Type | Default and behavior |
| --- | --- | --- |
| `value` | `string` | Required. The complete Markdown document. |
| `onChange` | `(next: string) => void` | Required. Receives the complete Markdown string after a user edit, including toolbar edits. Updating `value` from the parent does not fire this callback. |
| `theme` | `"dark" \| "light"` | `"dark"`. Supports changes while mounted. |
| `height` | `string` | `"100%"`. Sets the height of the editor area. |
| `className` | `string` | Applies a CSS class to the outer container. |
| `style` | `React.CSSProperties` | Applies inline styles to the outer container. |
| `toolbar` | `boolean` | `false`. Shows formatting controls above the editor. |
| `onImageUpload` | `(file: File) => Promise<string>` | Adds the image picker when `toolbar` is enabled. Resolve with the image URL. |
| `placeholder` | `string` | Text to show in an empty document. Set this prop at mount. |

## Editing behavior

The editor uses CodeMirror keymaps for standard editing and undo and redo. Tab indents the document. Raw HTML remains editable Markdown source. If your app converts saved Markdown to HTML elsewhere, sanitize the generated HTML there.

See the [installation guide](./installation.md) for a controlled editor example.
