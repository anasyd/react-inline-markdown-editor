import { forceParsing } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { Decoration, EditorView } from "@codemirror/view";
import { afterEach, describe, expect, it } from "vitest";
import { liveMarkdownDecorations } from "../src/decorations";
import { buildExtensions } from "../src/editor";

const hiddenSyntax = Decoration.replace({});
let view: EditorView | undefined;

function createEditor(doc: string, anchor: number): EditorView {
  view = new EditorView({
    state: EditorState.create({
      doc,
      selection: { anchor },
      extensions: buildExtensions("light"),
    }),
    parent: document.body,
  });
  expect(forceParsing(view, doc.length, 1000)).toBe(true);
  return view;
}

function syntaxRanges(editor: EditorView) {
  const ranges: { from: number; to: number; visible: boolean }[] = [];
  const decorations = editor.plugin(liveMarkdownDecorations)?.decorations;
  if (!decorations) throw new Error("Missing live Markdown decorations");

  decorations.between(0, editor.state.doc.length, (from, to, decoration) => {
    if (decoration.spec.class === "ob-syntax" || decoration.eq(hiddenSyntax)) {
      ranges.push({ from, to, visible: decoration.spec.class === "ob-syntax" });
    }
  });

  return ranges.sort((left, right) => left.from - right.from);
}

afterEach(() => {
  view?.destroy();
  view = undefined;
});

describe("live Markdown decorations", () => {
  it("reveals heading markers only on the cursor line", () => {
    const doc = "# Notes\n\n## Draft";
    const editor = createEditor(doc, 3);

    expect(syntaxRanges(editor)).toEqual([
      { from: 0, to: 1, visible: true },
      { from: 9, to: 11, visible: false },
    ]);

    editor.dispatch({ selection: { anchor: doc.length } });

    expect(syntaxRanges(editor)).toEqual([
      { from: 0, to: 1, visible: false },
      { from: 9, to: 11, visible: true },
    ]);
  });

  it.each([
    ["**draft**", [[0, 2], [7, 9]]],
    ["*draft*", [[0, 1], [6, 7]]],
    ["`draft`", [[0, 1], [6, 7]]],
    ["[draft](/notes)", [[0, 1], [6, 7], [7, 8], [8, 14], [14, 15]]],
  ] as const)("reveals the syntax of %s when the cursor enters it", (markup, markers) => {
    const doc = `${markup}\n\nMore notes`;
    const editor = createEditor(doc, doc.length);

    expect(syntaxRanges(editor)).toEqual(
      markers.map(([from, to]) => ({ from, to, visible: false })),
    );

    editor.dispatch({ selection: { anchor: 3 } });

    expect(syntaxRanges(editor)).toEqual(
      markers.map(([from, to]) => ({ from, to, visible: true })),
    );
  });

  it("switches between inline image preview and image Markdown", () => {
    const markup = "![Trail map](https://example.com/map.png)";
    const doc = `${markup}\n\nRoute notes`;
    const editor = createEditor(doc, doc.length);
    const image = editor.contentDOM.querySelector<HTMLImageElement>("img.ob-image-embed");

    expect(image?.alt).toBe("Trail map");
    expect(image?.src).toBe("https://example.com/map.png");

    editor.dispatch({ selection: { anchor: 3 } });

    expect(editor.contentDOM.querySelector<HTMLImageElement>("img.ob-image-embed")).toBeNull();
    expect(editor.contentDOM.querySelector(".cm-line")?.textContent).toBe(markup);
  });
});
