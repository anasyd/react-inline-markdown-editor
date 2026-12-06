# Format text with the toolbar

Set the boolean `toolbar` prop to show the formatting buttons. Each button edits the underlying Markdown, so the result also reaches your `onChange` handler.

```jsx
<InlineMarkdownEditor value={markdown} onChange={setMarkdown} toolbar />
```

## Format a word or insert a link

Select a word before clicking **Bold**, **Italic**, or **Inline code**. For example, selecting “draft” and clicking **Bold** produces `**draft**`. With an empty selection, the button inserts and selects placeholder text so you can immediately type your own.

Select “Release notes” and click **Link**. The editor inserts `[Release notes](url)` and selects `url`. Type or paste the destination to replace it. Clicking **Link** with an empty selection uses `text` for the label.

## Format several lines

Select the lines you want to change, ending the selection on the last target line. With only a cursor, the command applies to its current line.

| Button | Change to the selected lines |
| --- | --- |
| Bullet list | Adds `- ` to the start of each line. |
| Numbered list | Adds `1. `, `2. `, and successive numbers starting from the first selected line. |
| Quote | Adds `> ` to the start of each line. |

These commands insert markers each time you use them. To reverse an accidental second click, use Undo. For a heading or a fenced code block, type the Markdown directly. See [Markdown and live preview](./editing.md) for the available previews.

## Add the image button

The toolbar shows **Upload image** when you also supply `onImageUpload`. While the upload is pending, the button is disabled. On success, the editor inserts the reference at the cursor’s position when the upload finishes. [Connect your upload endpoint](./upload-images.md).
