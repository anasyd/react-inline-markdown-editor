// src/InlineMarkdownEditor.tsx
"use client";

import * as React from "react";
import { EditorView, ViewUpdate } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { buildExtensions, themeCompartment, getThemeExtension } from "./editor";

export type InlineMarkdownEditorProps = {
  /** Controlled markdown content */
  value: string;
  /** Called on every document change with the full new markdown string */
  onChange: (next: string) => void;
  /** Visual theme. Defaults to "dark". */
  theme?: "dark" | "light";
  /** Class applied to the outer container div */
  className?: string;
  /** Inline styles for the outer container div */
  style?: React.CSSProperties;
  /** Initial height. Defaults to "100%". Override with a px/vh value. */
  height?: string;
};

export const InlineMarkdownEditor: React.FC<InlineMarkdownEditorProps> = ({
  value,
  onChange,
  theme = "dark",
  className,
  style,
  height = "100%",
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const viewRef = React.useRef<EditorView | null>(null);

  // Keep onChange stable in a ref so the CM6 listener never goes stale
  const onChangeRef = React.useRef(onChange);
  React.useLayoutEffect(() => { onChangeRef.current = onChange; });

  // Flag: was the last doc change initiated from inside CM6?
  // Used to skip the value-sync effect when we already have the latest content.
  const skipNextSync = React.useRef(false);

  // ── Mount the editor once ────────────────────────────────────────────
  React.useEffect(() => {
    if (!containerRef.current) return;

    const updateListener = EditorView.updateListener.of((update: ViewUpdate) => {
      if (update.docChanged) {
        skipNextSync.current = true;
        onChangeRef.current(update.state.doc.toString());
      }
    });

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [...buildExtensions(theme), updateListener],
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

  // ── Sync external value changes into CM6 ────────────────────────────
  React.useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    // Skip if CM6 itself caused this value change
    if (skipNextSync.current) {
      skipNextSync.current = false;
      return;
    }

    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
        // Don't push this onto the undo stack — it's an external change
        annotations: [],
      });
    }
  }, [value]);

  // ── Swap theme at runtime via Compartment (no remount needed) ────────
  React.useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartment.reconfigure(getThemeExtension(theme)),
    });
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ height, ...style }}
    />
  );
};
