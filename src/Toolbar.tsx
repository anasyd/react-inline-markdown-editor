// src/Toolbar.tsx
"use client";

import * as React from "react";
import { EditorView } from "@codemirror/view";
import {
  toggleBold,
  toggleItalic,
  toggleInlineCode,
  insertLink,
  toggleBulletList,
  toggleNumberedList,
  toggleQuote,
  insertImageMarkdown,
} from "./commands";

export type ToolbarProps = {
  /** Returns the live EditorView, or null before mount. */
  getView: () => EditorView | null;
  theme: "dark" | "light";
  onImageUpload?: (file: File) => Promise<string>;
};

// 24x24 stroke icons.
const ICONS: Record<string, string> = {
  bold: "M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z",
  italic: "M19 5h-6M11 19H5M15 5L9 19",
  link: "M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1",
  bullet: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  numbered: "M10 6h11M10 12h11M10 18h11M4 5l1-1v5M3.5 9.5h2",
  quote: "M7 7H4v6h3l-1 4M16 7h-3v6h3l-1 4",
  code: "M8 6l-6 6 6 6M16 6l6 6-6 6",
  image:
    "M3 5h18v14H3zM3 16l5-5 4 4 3-3 5 5M9 9.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0",
};

function Icon({ name }: { name: string }): React.ReactElement {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

export const Toolbar: React.FC<ToolbarProps> = ({
  getView,
  theme,
  onImageUpload,
}) => {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const palette =
    theme === "dark"
      ? { bg: "#181825", border: "#313244", fg: "#cdd6f4", hover: "#313244" }
      : { bg: "#f3f4f6", border: "#d1d5db", fg: "#1a1a1a", hover: "#e5e7eb" };

  const run = (cmd: (v: EditorView) => void) => () => {
    const v = getView();
    if (v) cmd(v);
  };

  const handleFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = e.target.files?.[0];
    e.target.value = "";
    const v = getView();
    if (!file || !onImageUpload || !v) return;
    setUploading(true);
    try {
      const url = await onImageUpload(file);
      insertImageMarkdown(v, url, file.name);
    } catch (err) {
      console.error("react-inline-markdown-editor: image upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  const btnStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "30px",
    height: "30px",
    padding: 0,
    border: "none",
    borderRadius: "5px",
    background: "transparent",
    color: palette.fg,
    cursor: "pointer",
  };

  const Button = ({
    name,
    title,
    onClick,
    disabled,
  }: {
    name: string;
    title: string;
    onClick: () => void;
    disabled?: boolean;
  }): React.ReactElement => (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      style={{ ...btnStyle, opacity: disabled ? 0.5 : 1 }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = palette.hover;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
      }}
    >
      <Icon name={name} />
    </button>
  );

  return (
    <div
      style={{
        display: "flex",
        gap: "2px",
        flexWrap: "wrap",
        padding: "5px 8px",
        background: palette.bg,
        borderBottom: `1px solid ${palette.border}`,
      }}
    >
      <Button name="bold" title="Bold" onClick={run(toggleBold)} />
      <Button name="italic" title="Italic" onClick={run(toggleItalic)} />
      <Button name="link" title="Link" onClick={run(insertLink)} />
      <Button
        name="bullet"
        title="Bullet list"
        onClick={run(toggleBulletList)}
      />
      <Button
        name="numbered"
        title="Numbered list"
        onClick={run(toggleNumberedList)}
      />
      <Button name="quote" title="Quote" onClick={run(toggleQuote)} />
      <Button name="code" title="Inline code" onClick={run(toggleInlineCode)} />
      {onImageUpload && (
        <>
          <Button
            name="image"
            title="Upload image"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            style={{ display: "none" }}
          />
        </>
      )}
    </div>
  );
};
