// src/InlineMarkdownEditor.tsx
"use client";

import * as React from "react";
import { EditorView, ViewUpdate } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { buildExtensions, themeCompartment, getThemeExtension } from "./editor";
import { Toolbar } from "./Toolbar";

export type InlineMarkdownEditorProps = {
  /** Controlled markdown content */
  value: string;
  /** Called on every document change with the full new markdown string */
  onChange: (next: string) => void;
  /** Visual theme. Defaults to "dark". */
  theme?: "dark" | "light";
  /** Render the formatting toolbar above the editor. Defaults to false. */
  toolbar?: boolean;
  /** Upload handler. When provided, the toolbar shows an image button. */
  onImageUpload?: (file: File) => Promise<string>;
  /** Text shown when the document is empty. */
  placeholder?: string;
  /** Class applied to the outer container div */
  className?: string;
  /** Inline styles for the outer container div */
  style?: React.CSSProperties;
  /** Editor height. Defaults to "100%". Accepts any CSS length. */
  height?: string;
};

export const InlineMarkdownEditor: React.FC<InlineMarkdownEditorProps> = ({
  value,
  onChange,
  theme = "dark",
  toolbar = false,
  onImageUpload,
  placeholder,
  className,
  style,
  height = "100%",
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const viewRef = React.useRef<EditorView | null>(null);

  const onChangeRef = React.useRef(onChange);
  React.useLayoutEffect(() => {
    onChangeRef.current = onChange;
  });

  const skipNextSync = React.useRef(false);

  // Mount the editor once
  React.useEffect(() => {
    if (!containerRef.current) return;

    const updateListener = EditorView.updateListener.of(
      (update: ViewUpdate) => {
        if (update.docChanged) {
          skipNextSync.current = true;
          onChangeRef.current(update.state.doc.toString());
        }
      },
    );

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [...buildExtensions(theme, placeholder), updateListener],
      }),
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally empty — mount once

  // Sync external value changes into CM6
  React.useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    if (skipNextSync.current) {
      skipNextSync.current = false;
      return;
    }

    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
        annotations: [],
      });
    }
  }, [value]);

  // Swap theme at runtime via Compartment
  React.useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartment.reconfigure(getThemeExtension(theme)),
    });
  }, [theme]);

  return (
    <div className={className} style={style}>
      {toolbar && (
        <Toolbar
          getView={() => viewRef.current}
          theme={theme}
          onImageUpload={onImageUpload}
        />
      )}
      <div ref={containerRef} style={{ height }} />
    </div>
  );
};
