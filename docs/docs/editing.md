# Markdown and live preview

The editor stores plain Markdown. Moving the cursor changes which syntax markers you see. You can copy the same Markdown or pass it to a renderer regardless of how the editor displays it.

## Try it with a short note

Paste the following into the editor. Click the heading, then click inside the link label. On the heading line you can change the number of hashes. Inside the link you can edit both the label and its destination. Move to the blank line at the end to see their formatted appearance.

```markdown
## Release notes

Read the **setup guide** in the [project docs](/docs).

- Install the package
- Open the example
```

## What gets previewed?

| Markdown | What you see while editing |
| --- | --- |
| Headings, `#` through `######` | The heading has level-specific styling. Its hashes appear when the cursor is on its line. |
| Bold, italic, strikethrough, inline code | Move the cursor into a formatted span to edit its delimiters. Outside the span, the text carries the formatting. |
| Links | Outside the link, the editor displays the label and hides the destination. Select within the link to edit the URL. |
| Images | A reference such as `![Map](/map.png)` displays an image when the cursor leaves its line. You can type a reference to an existing image directly. |
| Bulleted and numbered lists | A bullet marker becomes a visual bullet away from the active line. Numbered items keep their numbers. |
| Quotes | The quote text and its leading `>` receive quote styling. |
| Fenced code blocks | The block, fence markers, and language label receive styling. The opening and closing fences remain visible. |
| Horizontal rules | A rule such as `---` on its own line receives separator styling. |

Other content, including raw HTML, remains part of the document. For a published article or read-only page, pass the saved string to your app’s Markdown renderer.

## Keyboard editing

Long lines wrap to fit the editor. A visual wrap leaves the Markdown string intact. Enter inserts a real line break. The editor includes CodeMirror’s editing and history keymaps, including undo and redo. Tab indents inside the editor. To move keyboard focus out, press Escape and then Tab.
