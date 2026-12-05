# Component API

The package exports the named component `InlineMarkdownEditor` and the TypeScript type `InlineMarkdownEditorProps`.

| Prop | Type | Default and behavior |
| --- | --- | --- |
| `value` | `string` | Required. The complete Markdown document. |
| `onChange` | `(next: string) => void` | Required. Receives the complete Markdown string when the document changes. |
| `theme` | `"dark" \| "light"` | `"dark"`. Supports changes while mounted. |
| `height` | `string` | `"100%"`. Sets the height of the editor container. |
| `className` | `string` | Applies a CSS class to the outer container. |
| `style` | `React.CSSProperties` | Applies inline styles to the editor container. The inline style takes precedence if it also sets height. |

## Editing behavior

The editor uses CodeMirror keymaps for standard editing and undo and redo. Tab indents the document. Raw HTML remains editable Markdown source. If your app converts saved Markdown to HTML elsewhere, sanitize the generated HTML there.

See the [quick start](./index.md) for a controlled editor example.
