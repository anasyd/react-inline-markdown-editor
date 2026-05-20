// src/theme-dark.ts
import { EditorView } from "@codemirror/view";
import { Extension } from "@codemirror/state";

export const darkTheme: Extension = EditorView.theme(
  {
    "&": {
      backgroundColor: "#1e1e2e",
      color: "#cdd6f4",
      fontFamily:
        "'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
      fontSize: "16px",
      lineHeight: "1.7",
      height: "100%",
    },
    ".cm-scroller": { overflow: "auto" },
    ".cm-content": {
      padding: "24px 32px",
      caretColor: "#cdd6f4",
      maxWidth: "800px",
      margin: "0 auto",
    },
    ".cm-focused": { outline: "none" },
    ".cm-line": { padding: "1px 0" },
    ".cm-cursor": { borderLeftColor: "#cdd6f4", borderLeftWidth: "2px" },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "#313244 !important",
    },
    // Headings
    ".ob-h1": {
      color: "#cba6f7",
      fontSize: "2em",
      fontWeight: "700",
      lineHeight: "1.3",
      marginBottom: "4px",
    },
    ".ob-h2": {
      color: "#cba6f7",
      fontSize: "1.5em",
      fontWeight: "700",
      lineHeight: "1.3",
    },
    ".ob-h3": {
      color: "#cba6f7",
      fontSize: "1.25em",
      fontWeight: "700",
      lineHeight: "1.3",
    },
    ".ob-h4": { color: "#cba6f7", fontSize: "1.1em", fontWeight: "700" },
    ".ob-h5": { color: "#cba6f7", fontWeight: "700" },
    ".ob-h6": { color: "#a6adc8", fontWeight: "700" },
    // Inline formatting
    ".ob-bold": { fontWeight: "700", color: "#cdd6f4" },
    ".ob-italic": { fontStyle: "italic", color: "#cdd6f4" },
    ".ob-strikethrough": { textDecoration: "line-through", color: "#6c7086" },
    ".ob-code": {
      color: "#f38ba8",
      backgroundColor: "#313244",
      borderRadius: "4px",
      padding: "1px 5px",
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontSize: "0.9em",
    },
    ".ob-link": { color: "#89b4fa", textDecoration: "underline", cursor: "pointer" },
    ".ob-link-text": { color: "#89b4fa" },
    // Syntax markers (shown dimmed when cursor is active in the span)
    ".ob-syntax": { color: "#45475a", opacity: "0.7" },
    // Blockquote
    ".ob-blockquote": {
      borderLeft: "3px solid #585b70",
      paddingLeft: "16px",
      color: "#9399b2",
      fontStyle: "italic",
    },
    ".ob-blockquote-mark": { color: "#45475a" },
    // List markers
    ".ob-list-mark": { color: "#89b4fa", fontWeight: "600" },
    // Horizontal rule
    ".ob-hr": { color: "#45475a", letterSpacing: "4px" },
    // Code block (fenced)
    ".ob-code-block": {
      backgroundColor: "#181825",
      borderRadius: "6px",
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: "0.9em",
      color: "#cdd6f4",
    },
    ".ob-fence-mark": { color: "#45475a" },
    ".ob-code-info": { color: "#a6e3a1", fontSize: "0.8em" },
    // Image alt text
    ".ob-image": { color: "#f9e2af" },
  },
  { dark: true }
);
