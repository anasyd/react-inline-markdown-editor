// src/theme-light.ts
import { EditorView } from "@codemirror/view";
import { Extension } from "@codemirror/state";

export const lightTheme: Extension = EditorView.theme(
  {
    "&": {
      backgroundColor: "#fafafa",
      color: "#1a1a1a",
      fontFamily:
        "'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      fontSize: "16px",
      lineHeight: "1.7",
      height: "100%",
    },
    ".cm-scroller": { overflow: "auto" },
    ".cm-content": {
      padding: "24px 32px",
      caretColor: "#1a1a1a",
      maxWidth: "800px",
      margin: "0 auto",
    },
    ".cm-focused": { outline: "none" },
    ".cm-line": { padding: "1px 0" },
    ".cm-cursor": { borderLeftColor: "#1a1a1a", borderLeftWidth: "2px" },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "#e5e7eb !important",
    },
    // Headings
    ".ob-h1": {
      color: "#7c3aed",
      fontSize: "2em",
      fontWeight: "700",
      lineHeight: "1.3",
      marginBottom: "4px",
    },
    ".ob-h2": { color: "#7c3aed", fontSize: "1.5em", fontWeight: "700", lineHeight: "1.3" },
    ".ob-h3": { color: "#7c3aed", fontSize: "1.25em", fontWeight: "700", lineHeight: "1.3" },
    ".ob-h4": { color: "#7c3aed", fontSize: "1.1em", fontWeight: "700" },
    ".ob-h5": { color: "#7c3aed", fontWeight: "700" },
    ".ob-h6": { color: "#9333ea", fontWeight: "700" },
    // Inline formatting
    ".ob-bold": { fontWeight: "700", color: "#1a1a1a" },
    ".ob-italic": { fontStyle: "italic", color: "#1a1a1a" },
    ".ob-strikethrough": { textDecoration: "line-through", color: "#9ca3af" },
    ".ob-code": {
      color: "#dc2626",
      backgroundColor: "#f3f4f6",
      borderRadius: "4px",
      padding: "1px 5px",
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontSize: "0.9em",
    },
    ".ob-link": { color: "#2563eb", textDecoration: "underline", cursor: "pointer" },
    ".ob-link-text": { color: "#2563eb" },
    // Syntax markers (dimmed when cursor is in span)
    ".ob-syntax": { color: "#d1d5db", opacity: "0.9" },
    // Blockquote
    ".ob-blockquote": {
      borderLeft: "3px solid #d1d5db",
      paddingLeft: "16px",
      color: "#6b7280",
      fontStyle: "italic",
    },
    ".ob-blockquote-mark": { color: "#d1d5db" },
    // List markers
    ".ob-list-mark": { color: "#2563eb", fontWeight: "600" },
    // Horizontal rule
    ".ob-hr": { color: "#d1d5db", letterSpacing: "4px" },
    // Code block (fenced)
    ".ob-code-block": {
      backgroundColor: "#f3f4f6",
      borderRadius: "6px",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: "0.9em",
      color: "#1a1a1a",
    },
    ".ob-fence-mark": { color: "#d1d5db" },
    ".ob-code-info": { color: "#16a34a", fontSize: "0.8em" },
    // Image
    ".ob-image": { color: "#d97706" },
  },
  { dark: false }
);
