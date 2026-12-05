// src/commands.ts
// Markdown text transforms. Each takes the EditorView and dispatches a
// transaction. No React, no DOM beyond CodeMirror.
import { EditorView } from "@codemirror/view";
import { EditorSelection } from "@codemirror/state";

// Wrap each selection range in before/after. With an empty selection,
// insert the placeholder and select it.
function wrap(
  view: EditorView,
  before: string,
  after: string,
  placeholder: string,
): void {
  const { state } = view;
  const tr = state.changeByRange((range) => {
    const selected = state.sliceDoc(range.from, range.to);
    const text = selected || placeholder;
    return {
      changes: {
        from: range.from,
        to: range.to,
        insert: before + text + after,
      },
      range: EditorSelection.range(
        range.from + before.length,
        range.from + before.length + text.length,
      ),
    };
  });
  view.dispatch(state.update(tr, { scrollIntoView: true }));
  view.focus();
}

export const toggleBold = (view: EditorView): void =>
  wrap(view, "**", "**", "bold text");

export const toggleItalic = (view: EditorView): void =>
  wrap(view, "*", "*", "italic text");

export const toggleInlineCode = (view: EditorView): void =>
  wrap(view, "`", "`", "code");

// Insert [text](url); leaves "url" selected so it can be typed over.
export const insertLink = (view: EditorView): void => {
  const { state } = view;
  const tr = state.changeByRange((range) => {
    const selected = state.sliceDoc(range.from, range.to) || "text";
    const insert = `[${selected}](url)`;
    const urlStart = range.from + 1 + selected.length + 2;
    return {
      changes: { from: range.from, to: range.to, insert },
      range: EditorSelection.range(urlStart, urlStart + 3),
    };
  });
  view.dispatch(state.update(tr, { scrollIntoView: true }));
  view.focus();
};

// Prefix every line touched by the selection. prefix(i) is called with the
// zero-based index of the line within the run.
function prefixLines(view: EditorView, prefix: (i: number) => string): void {
  const { state } = view;
  const changes: { from: number; insert: string }[] = [];
  const seen = new Set<number>();
  for (const range of state.selection.ranges) {
    const startLine = state.doc.lineAt(range.from).number;
    const endLine = state.doc.lineAt(range.to).number;
    let i = 0;
    for (let ln = startLine; ln <= endLine; ln++) {
      if (seen.has(ln)) continue;
      seen.add(ln);
      changes.push({ from: state.doc.line(ln).from, insert: prefix(i) });
      i++;
    }
  }
  view.dispatch(state.update({ changes, scrollIntoView: true }));
  view.focus();
}

export const toggleBulletList = (view: EditorView): void =>
  prefixLines(view, () => "- ");

export const toggleNumberedList = (view: EditorView): void =>
  prefixLines(view, (i) => `${i + 1}. `);

export const toggleQuote = (view: EditorView): void =>
  prefixLines(view, () => "> ");

// Insert ![alt](url) at the primary cursor.
export function insertImageMarkdown(
  view: EditorView,
  url: string,
  alt: string,
): void {
  const { state } = view;
  const pos = state.selection.main.head;
  const insert = `![${alt}](${url})`;
  view.dispatch(
    state.update({
      changes: { from: pos, insert },
      selection: { anchor: pos + insert.length },
      scrollIntoView: true,
    }),
  );
  view.focus();
}
