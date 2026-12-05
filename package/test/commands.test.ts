import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { afterEach, describe, expect, it } from "vitest";
import {
  insertImageMarkdown,
  insertLink,
  toggleBold,
  toggleBulletList,
  toggleInlineCode,
  toggleItalic,
  toggleNumberedList,
  toggleQuote,
} from "../src/commands";

let view: EditorView | undefined;

function createEditor(doc: string, anchor = 0, head = anchor): EditorView {
  view = new EditorView({
    state: EditorState.create({ doc, selection: { anchor, head } }),
    parent: document.body,
  });
  return view;
}

function selectedText(editor: EditorView): string {
  const { from, to } = editor.state.selection.main;
  return editor.state.sliceDoc(from, to);
}

afterEach(() => {
  view?.destroy();
  view = undefined;
});

describe("inline formatting commands", () => {
  it.each([
    ["bold", toggleBold, "**note**"],
    ["italic", toggleItalic, "*note*"],
    ["inline code", toggleInlineCode, "`note`"],
  ] as const)("wraps selected text as %s and keeps it selected", (_label, command, expected) => {
    const editor = createEditor("A note.", 2, 6);

    command(editor);

    expect(editor.state.doc.toString()).toBe(`A ${expected}.`);
    expect(selectedText(editor)).toBe("note");
  });

  it.each([
    [toggleBold, "**bold text**", "bold text"],
    [toggleItalic, "*italic text*", "italic text"],
    [toggleInlineCode, "`code`", "code"],
  ] as const)("selects the inserted formatting placeholder", (command, expected, placeholder) => {
    const editor = createEditor("A .", 2);

    command(editor);

    expect(editor.state.doc.toString()).toBe(`A ${expected}.`);
    expect(selectedText(editor)).toBe(placeholder);
  });

  it("uses selected text for the link label and selects the URL placeholder", () => {
    const editor = createEditor("Read the docs.", 9, 13);

    insertLink(editor);

    expect(editor.state.doc.toString()).toBe("Read the [docs](url).");
    expect(selectedText(editor)).toBe("url");
  });

  it("inserts image Markdown at the cursor and moves it past the image", () => {
    const editor = createEditor("Before after", 7);
    const url = "https://example.com/map.png";
    const image = `![Map](${url})`;

    insertImageMarkdown(editor, url, "Map");

    expect(editor.state.doc.toString()).toBe(`Before ${image}after`);
    expect(editor.state.selection.main.head).toBe(7 + image.length);
    expect(editor.state.selection.main.empty).toBe(true);
  });
});

describe("line formatting commands", () => {
  it.each([
    ["bullet", toggleBulletList, "- Cherry\n- Lime"],
    ["numbered", toggleNumberedList, "1. Cherry\n2. Lime"],
    ["quote", toggleQuote, "> Cherry\n> Lime"],
  ] as const)("formats only the selected lines as a %s", (_label, command, expected) => {
    const prefix = "Fruit\n";
    const selection = "Cherry\nLime";
    const editor = createEditor(
      `${prefix}${selection}\nDrinks`,
      prefix.length + 1,
      prefix.length + selection.length,
    );

    command(editor);

    expect(editor.state.doc.toString()).toBe(`${prefix}${expected}\nDrinks`);
  });
});
