import * as React from "react";
import { createRoot } from "react-dom/client";
import { InlineMarkdownEditor } from "../../package/src";
import "./styles.css";

const sample = [
  "# Field notes",
  "",
  "Move the cursor between lines to reveal the **Markdown markers**.",
  "",
  "- Select text and use the toolbar to add formatting.",
  "- Switch themes while you edit.",
  "",
  "> The preview updates as you type.",
].join("\n");

function Playground() {
  const [markdown, setMarkdown] = React.useState(sample);
  const [dark, setDark] = React.useState(true);
  const [toolbar, setToolbar] = React.useState(true);
  const theme = dark ? "dark" : "light";

  return (
    <main>
      <h1>Inline Markdown editor playground</h1>
      <div className="controls">
        <label>
          <input
            type="checkbox"
            checked={dark}
            onChange={(event) => setDark(event.currentTarget.checked)}
          />
          Dark theme
        </label>
        <label>
          <input
            type="checkbox"
            checked={toolbar}
            onChange={(event) => setToolbar(event.currentTarget.checked)}
          />
          Formatting toolbar
        </label>
      </div>
      <InlineMarkdownEditor
        className="editor"
        style={{ colorScheme: theme }}
        value={markdown}
        onChange={setMarkdown}
        theme={theme}
        toolbar={toolbar}
        height="min(24rem, 65vh)"
        placeholder="Write Markdown…"
      />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Playground />);
