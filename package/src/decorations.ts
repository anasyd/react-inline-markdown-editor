// src/decorations.ts
import {
  ViewPlugin,
  DecorationSet,
  Decoration,
  ViewUpdate,
  WidgetType,
  EditorView,
} from "@codemirror/view";
import { syntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";

// A widgetless replace decoration collapses the range out of layout entirely —
// the same mechanism code-folding uses. A display:none widget would instead
// leave a DOM node whose getBoundingClientRect is all-zeros, which breaks
// posAtCoords hit-testing and makes vertical cursor motion skip lines.
const HIDE = Decoration.replace({});

// Renders a list marker (-, *, +) as a typographic bullet.
class BulletWidget extends WidgetType {
  toDOM(): HTMLElement {
    const s = document.createElement("span");
    s.textContent = "•";
    s.className = "ob-list-mark";
    return s;
  }
  eq(): boolean {
    return true;
  }
}

// Renders an ![alt](url) image. Falls back to alt text on a load error.
class ImageWidget extends WidgetType {
  constructor(
    readonly url: string,
    readonly alt: string,
  ) {
    super();
  }
  eq(other: ImageWidget): boolean {
    return other.url === this.url && other.alt === this.alt;
  }
  toDOM(): HTMLElement {
    const img = document.createElement("img");
    img.src = this.url;
    img.alt = this.alt;
    img.className = "ob-image-embed";
    img.style.maxWidth = "100%";
    img.style.maxHeight = "320px";
    img.style.minHeight = "20px";
    img.style.borderRadius = "6px";
    img.style.display = "block";
    img.onerror = () => {
      const span = document.createElement("span");
      span.className = "ob-image";
      span.textContent = this.alt || this.url;
      img.replaceWith(span);
    };
    return img;
  }
}

type DecoEntry = { from: number; to: number; deco: Decoration };

function isCursorInRange(state: EditorState, from: number, to: number): boolean {
  for (const range of state.selection.ranges) {
    if (range.from >= from && range.to <= to) return true;
    if (range.from <= to && range.to >= from) return true;
  }
  return false;
}

function isCursorOnLine(state: EditorState, from: number): boolean {
  const line = state.doc.lineAt(from);
  for (const range of state.selection.ranges) {
    if (range.from >= line.from && range.from <= line.to) return true;
  }
  return false;
}

function buildDecorations(view: EditorView): DecorationSet {
  const { state } = view;
  const entries: DecoEntry[] = [];

  const add = (from: number, to: number, deco: Decoration) => {
    if (from < to) entries.push({ from, to, deco });
  };

  const mark = (cls: string) => Decoration.mark({ class: cls });

  syntaxTree(state).cursor().iterate((node) => {
    const { name, from, to } = node;

    // ── ATX Headings ──────────────────────────────────────────────────────
    // Level derived from node name: ATXHeading1 → h1, etc.
    if (/^ATXHeading[1-6]$/.test(name)) {
      const level = name.slice(-1); // "1"–"6"
      add(from, to, mark(`ob-h${level}`));
    }

    // HeaderMark = the leading `# ` characters in ATX headings
    if (name === "HeaderMark") {
      if (isCursorOnLine(state, from)) {
        add(from, to, mark("ob-syntax")); // show dimmed
      } else {
        add(from, to, HIDE); // hide when cursor is elsewhere
      }
    }

    // ── Strong emphasis (bold): **text** or __text__ ───────────────────
    if (name === "StrongEmphasis") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-bold"));
      }
    }

    // ── Emphasis (italic): *text* or _text_ ────────────────────────────
    if (name === "Emphasis") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-italic"));
      }
    }

    // EmphasisMark = ** / * / __ / _ markers (shared by bold and italic)
    if (name === "EmphasisMark") {
      const parentFrom = node.node.parent?.from ?? from;
      const parentTo = node.node.parent?.to ?? to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax")); // show dimmed
      } else {
        add(from, to, HIDE); // hide
      }
    }

    // ── Strikethrough: ~~text~~ (GFM) ─────────────────────────────────
    if (name === "Strikethrough") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-strikethrough"));
      }
    }
    if (name === "StrikethroughMark") {
      const parentFrom = node.node.parent?.from ?? from;
      const parentTo = node.node.parent?.to ?? to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }

    // ── Inline code: `code` ───────────────────────────────────────────
    if (name === "InlineCode") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-code"));
      }
    }
    // CodeMark inside InlineCode = the backtick(s)
    if (name === "CodeMark" && node.node.parent?.name === "InlineCode") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }

    // ── Links: [text](url) ────────────────────────────────────────────
    if (name === "Link") {
      if (!isCursorInRange(state, from, to)) {
        add(from, to, mark("ob-link"));
      }
    }
    // LinkMark = [ ] ( ) characters in links
    if (name === "LinkMark" && node.node.parent?.name === "Link") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }
    // URL inside Link (the url part) — hide when cursor away
    if (name === "URL" && node.node.parent?.name === "Link") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (!isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, HIDE);
      } else {
        add(from, to, mark("ob-syntax"));
      }
    }

    // ── Images: ![alt](url) ──────────────────────────────────────────
    if (name === "Image") {
      // Cursor off the line: replace the whole ![](...) with a rendered img.
      // return false so the iterator does not descend into the image's
      // LinkMark/URL children (their decorations would overlap the replace
      // and crash the range set).
      if (!isCursorOnLine(state, from)) {
        const text = state.doc.sliceString(from, to);
        const m = text.match(/^!\[([^\]]*)\]\(([^)\s]+)/);
        if (m) {
          add(
            from,
            to,
            Decoration.replace({ widget: new ImageWidget(m[2], m[1]) }),
          );
          return false;
        }
      }
      add(from, to, mark("ob-image"));
    }
    if (name === "LinkMark" && node.node.parent?.name === "Image") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, mark("ob-syntax"));
      } else {
        add(from, to, HIDE);
      }
    }
    if (name === "URL" && node.node.parent?.name === "Image") {
      const parentFrom = node.node.parent.from;
      const parentTo = node.node.parent.to;
      if (!isCursorInRange(state, parentFrom, parentTo)) {
        add(from, to, HIDE);
      } else {
        add(from, to, mark("ob-syntax"));
      }
    }

    // ── Blockquote ────────────────────────────────────────────────────
    if (name === "Blockquote") {
      add(from, to, mark("ob-blockquote"));
    }
    if (name === "BlockquoteMark") {
      if (isCursorOnLine(state, from)) {
        add(from, to, mark("ob-blockquote-mark"));
      } else {
        add(from, to, mark("ob-blockquote-mark")); // always show `>` but styled
      }
    }

    // ── List markers ─────────────────────────────────────────────────
    if (name === "ListMark") {
      const markText = state.doc.sliceString(from, to);
      const isBullet =
        markText === "-" || markText === "*" || markText === "+";
      if (isBullet && !isCursorOnLine(state, from)) {
        add(from, to, Decoration.replace({ widget: new BulletWidget() }));
      } else {
        add(from, to, mark("ob-list-mark"));
      }
    }

    // ── Fenced code blocks ───────────────────────────────────────────
    if (name === "FencedCode") {
      add(from, to, mark("ob-code-block"));
    }
    // CodeMark inside FencedCode = the ``` or ~~~ fence lines
    if (name === "CodeMark" && node.node.parent?.name === "FencedCode") {
      add(from, to, mark("ob-fence-mark"));
    }
    // CodeInfo = language specifier after opening fence
    if (name === "CodeInfo") {
      add(from, to, mark("ob-code-info"));
    }

    // ── Horizontal rule ──────────────────────────────────────────────
    if (name === "HorizontalRule") {
      add(from, to, mark("ob-hr"));
    }
  });

  // Decoration.set sorts by `from` AND `startSide` — RangeSetBuilder cannot,
  // since mark and replace decorations carry different sides at the same offset.
  return Decoration.set(
    entries.map(({ from, to, deco }) => deco.range(from, to)),
    true
  );
}

export const liveMarkdownDecorations = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = buildDecorations(view);
    }

    update(update: ViewUpdate) {
      // Rebuild on background-parse progress too: syntaxTree() returns a new
      // tree as the parser advances, and the initial mount often only has the
      // first viewport parsed — without this, off-screen lines never decorate.
      if (
        update.docChanged ||
        update.selectionSet ||
        update.viewportChanged ||
        syntaxTree(update.startState) !== syntaxTree(update.state)
      ) {
        this.decorations = buildDecorations(update.view);
      }
    }
  },
  { decorations: (instance) => instance.decorations }
);
