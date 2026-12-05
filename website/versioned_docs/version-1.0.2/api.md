# Component API

| Prop | Type | Default and behavior |
| --- | --- | --- |
| `value` | `string` | Required. The full Markdown source. |
| `onChange` | `(next: string) => void` | Required. Receives the updated Markdown source. |
| `className` | `string` | Applies a CSS class to the outer container. |
| `style` | `React.CSSProperties` | Applies inline styles to the outer container. |
| `previewClassName` | `string` | Defaults to `prose prose-sm max-w-none`. Styles the rendered preview. |
| `activeLineClassName` | `string` | Overrides the classes on the editable line. |
| `lineClassName` | `(lineIndex: number, isEditing: boolean) => string \| undefined` | Chooses a class for a line using its zero-based index and editing state. |
| `components` | `react-markdown.Components` | Overrides Markdown renderers. |
| `headingClassName` | `(level: 1 \| 2 \| 3 \| 4 \| 5 \| 6) => string \| undefined` | Chooses a class for a heading level. |
| `allowHtml` | `boolean` | `false`. Set to `true` to parse raw HTML. |
| `sanitizeSchema` | `Schema \| null` | Uses the default `hast-util-sanitize` schema. Passing `null` disables sanitization. Keep sanitization enabled for untrusted content. |

## Keyboard behavior

- **Up** and **Down** move between lines and preserve the caret column where possible.
- **Enter** splits the active line at the caret.
- **Backspace** at the start of a line joins it with the previous line.
- **Delete** at the end of a line joins it with the next line.
