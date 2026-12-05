// src/editor.ts
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { history, defaultKeymap, historyKeymap, indentWithTab } from "@codemirror/commands";
import { EditorView, keymap, drawSelection, dropCursor, rectangularSelection, crosshairCursor, placeholder as placeholderExt } from "@codemirror/view";
import { EditorState, Extension, Compartment } from "@codemirror/state";
import { liveMarkdownDecorations } from "./decorations";
import { darkTheme } from "./theme-dark";
import { lightTheme } from "./theme-light";

export const themeCompartment = new Compartment();

export function getThemeExtension(theme: "dark" | "light"): Extension {
  return theme === "dark" ? darkTheme : lightTheme;
}

export function buildExtensions(
  theme: "dark" | "light",
  placeholderText?: string,
): Extension[] {
  return [
    ...(placeholderText ? [placeholderExt(placeholderText)] : []),
    // Markdown language with GFM extensions
    markdown({ base: markdownLanguage }),

    // Undo/redo history
    history(),

    // Keyboard shortcuts: standard editing + history shortcuts
    keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),

    // Soft line wrapping
    EditorView.lineWrapping,

    // Spell check
    EditorView.contentAttributes.of({ spellcheck: "true" }),

    // Selection and cursor rendering
    drawSelection(),
    dropCursor(),

    // Allow rectangular selection with Alt+drag
    rectangularSelection(),
    crosshairCursor(),

    // Live-preview syntax decorations
    liveMarkdownDecorations,

    // Theme via Compartment (swappable at runtime)
    themeCompartment.of(getThemeExtension(theme)),
  ];
}
