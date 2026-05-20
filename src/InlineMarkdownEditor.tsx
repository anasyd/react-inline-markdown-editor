"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { defaultSchema, type Schema } from "hast-util-sanitize";

export type InlineMarkdownEditorProps = {
  value: string;
  onChange: (next: string) => void;

  /** Safe by default: HTML disabled. If true, raw HTML is parsed & sanitized. */
  allowHtml?: boolean;
  sanitizeSchema?: Schema | null;

  /** Tailwind hooks */
  className?: string; // whole area (border/bg/padding)
  style?: React.CSSProperties;
  previewClassName?: string; // typography container for rendered lines
  activeLineClassName?: string; // classes for the active editable line

  /** Per-line class resolver (applied to each line wrapper) */
  lineClassName?: (lineIndex: number, isEditing: boolean) => string | undefined;

  /** Optional: add/override ReactMarkdown renderers */
  components?: import("react-markdown").Components;

  /** Optional direct heading classes (if not styling via prose modifiers) */
  headingClassName?: (level: 1 | 2 | 3 | 4 | 5 | 6) => string | undefined;
};

const cx = (...xs: Array<string | undefined | false>) =>
  xs.filter(Boolean).join(" ");

export const InlineMarkdownEditor: React.FC<InlineMarkdownEditorProps> = ({
  value,
  onChange,
  allowHtml = false,
  sanitizeSchema = defaultSchema,

  className,
  style,
  previewClassName = "prose prose-sm max-w-none",
  activeLineClassName = "rounded-md bg-white px-3 py-2 shadow-sm focus-visible:outline-none",

  lineClassName,
  components,
  headingClassName,
}) => {
  const [editingLine, setEditingLine] = React.useState<number | null>(null);

  const lines = React.useMemo(() => value.split(/\r?\n/), [value]);

  // caret column we want when moving vertically
  const lastColRef = React.useRef<number>(0);
  // last line index interacted with (for fallback when not editing)
  const lastLineRef = React.useRef<number>(0);
  // caret position requested for the next active line (set by navigation edits)
  const desiredCaretRef = React.useRef<number | null>(null);

  // ref to the current active contentEditable <div>
  const activeRef = React.useRef<HTMLDivElement | null>(null);
  // ref to the focusable container that captures keys as a fallback
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  // ----- caret helpers for contentEditable (single-line) -----
  const getCaret = React.useCallback((): number => {
    const el = activeRef.current;
    if (!el) return 0;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return 0;
    const range = sel.getRangeAt(0);
    // Make sure selection is inside our element
    if (!el.contains(range.startContainer)) return 0;
    // For single-line (text only), offset is enough
    return range.startOffset;
  }, []);

  const setCaret = React.useCallback((pos: number) => {
    const el = activeRef.current;
    if (!el) return;
    el.focus();
    const textNode = el.firstChild ?? el; // if empty, set on element
    const length =
      textNode.nodeType === Node.TEXT_NODE
        ? textNode.textContent?.length ?? 0
        : el.textContent?.length ?? 0;
    const p = Math.max(0, Math.min(pos, length));
    const range = document.createRange();
    if (textNode.nodeType === Node.TEXT_NODE) {
      range.setStart(textNode, p);
      range.setEnd(textNode, p);
    } else {
      // fallback: set at end
      range.selectNodeContents(el);
      range.collapse(false);
    }
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }, []);

  const focusActive = React.useCallback(
    (pos?: number) => {
      // focus after mount/DOM paint
      requestAnimationFrame(() => {
        const textLen = activeRef.current?.textContent?.length ?? 0;
        const raw = typeof pos === "number" ? pos : textLen;
        const targetPos = Math.max(0, Math.min(raw, textLen));
        setCaret(targetPos);
        lastColRef.current = targetPos;
      });
    },
    [setCaret]
  );

  // ----- updating helpers -----
  const updateLines = React.useCallback(
    (
      updater: (arr: string[]) => void,
      nextEditIndex?: number | null,
      nextCaret?: number
    ) => {
      const next = value.split(/\r?\n/);
      updater(next);
      onChange(next.join("\n"));
      if (typeof nextEditIndex === "number") {
        if (typeof nextCaret === "number") {
          desiredCaretRef.current = nextCaret;
        }
        setEditingLine(nextEditIndex);
      }
    },
    [value, onChange, focusActive]
  );

  const setLine = (
    idx: number,
    text: string,
    keepEditingAt?: number,
    keepCaret?: number
  ) => {
    // For regular typing, avoid resetting focus/caret; only update content.
    updateLines((arr) => {
      arr[idx] = text.replace(/\n/g, " "); // enforce single line; no newlines in CE
    });
  };

  const goToLine = (idx: number, caretCol?: number) => {
    lastLineRef.current = idx;
    desiredCaretRef.current =
      typeof caretCol === "number" ? caretCol : lastColRef.current;
    setEditingLine(idx);
  };

  // Ensure focus after the DOM updates when switching lines or creating a new one.
  React.useEffect(() => {
    if (editingLine == null) return;
    // Run on next frame to guarantee the new contentEditable has mounted.
    requestAnimationFrame(() => {
      // keep container focused to continue capturing keys even between mounts
      containerRef.current?.focus();
      const desired =
        desiredCaretRef.current != null
          ? desiredCaretRef.current
          : lastColRef.current;
      focusActive(desired);
      desiredCaretRef.current = null;
    });
  }, [editingLine, focusActive]);

  // ----- keyboard handling on the active line (contentEditable) -----
  const onActiveKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    idx: number
  ) => {
    const el = activeRef.current;
    // refresh cached column
    lastColRef.current = getCaret();

    if (e.key === "ArrowUp") {
      e.preventDefault();
      const target = idx - 1;
      if (target < 0) return;
      goToLine(target, lastColRef.current);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const target = idx + 1;
      if (target >= lines.length) return;
      goToLine(target, lastColRef.current);
      return;
    }
    if (e.key === "Enter") {
      // split the line at caret into two lines
      e.preventDefault();
      const caret = getCaret();
      const text = el?.textContent ?? "";
      const before = text.slice(0, caret);
      const after = text.slice(caret);
      updateLines(
        (arr) => {
          arr.splice(idx, 1, before, after);
        },
        idx + 1,
        0
      );
      return;
    }
    if (e.key === "Backspace") {
      const caret = getCaret();
      if (caret === 0) {
        // merge with previous
        if (idx === 0) return;
        e.preventDefault();
        const prevLen = (lines[idx - 1] ?? "").length;
        updateLines(
          (arr) => {
            const prev = arr[idx - 1];
            const cur = arr[idx];
            arr.splice(idx - 1, 2, prev + cur);
          },
          idx - 1,
          prevLen
        );
        return;
      }
    }
    if (e.key === "Delete") {
      const elText = el?.textContent ?? "";
      const caret = getCaret();
      if (caret >= elText.length) {
        // merge with next
        if (idx >= lines.length - 1) return;
        e.preventDefault();
        const curLen = elText.length;
        updateLines(
          (arr) => {
            const cur = arr[idx];
            const next = arr[idx + 1];
            arr.splice(idx, 2, cur + next);
          },
          idx,
          curLen
        );
        return;
      }
    }
  };

  const onActiveInput = (idx: number) => {
    const text = activeRef.current?.textContent ?? "";
    const caret = getCaret();
    setLine(idx, text, idx, caret);
  };

  // keep column updated on selection changes inside CE
  const onActiveSelect = () => {
    lastColRef.current = getCaret();
  };

  // ----- safe markdown rendering setup -----
  const rehypePlugins = React.useMemo(() => {
    const list: any[] = [];
    if (allowHtml) list.push(rehypeRaw);
    if (sanitizeSchema !== null)
      list.push([rehypeSanitize, sanitizeSchema ?? defaultSchema]);
    return list;
  }, [allowHtml, sanitizeSchema]);

  const markdownComponents = React.useMemo(() => {
    const h =
      (L: 1 | 2 | 3 | 4 | 5 | 6) =>
      ({ node, className, ...rest }: any) =>
        React.createElement(
          `h${L}`,
          { className: cx(headingClassName?.(L), className), ...rest },
          rest.children
        );
    return {
      h1: h(1),
      h2: h(2),
      h3: h(3),
      h4: h(4),
      h5: h(5),
      h6: h(6),
      ...(components ?? {}),
    } as NonNullable<typeof components>;
  }, [components, headingClassName]);

  // ----- block grouping (tables, fenced code) -----
  type Block =
    | { kind: "normal"; start: number; end: number }
    | { kind: "code" | "table"; start: number; end: number };

  const isFenceStart = (s: string) => {
    const m = s.match(/^\s*([`~]{3,})/);
    return m ? m[1][0] : null; // '`' or '~'
  };
  const isFenceEnd = (s: string, ch: string) => new RegExp(`^\\s*[${ch}]{3,}`).test(s);

  const isTableSep = (s: string) =>
    /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(s);

  const buildBlocks = React.useCallback((ls: string[]): Block[] => {
    const out: Block[] = [];
    let i = 0;
    while (i < ls.length) {
      const line = ls[i] ?? "";
      // fenced code
      const fenceCh = isFenceStart(line);
      if (fenceCh) {
        let j = i + 1;
        while (j < ls.length && !isFenceEnd(ls[j] ?? "", fenceCh)) j++;
        if (j < ls.length) {
          out.push({ kind: "code", start: i, end: j });
          i = j + 1;
          continue;
        } else {
          // no closing fence; treat to end
          out.push({ kind: "code", start: i, end: ls.length - 1 });
          break;
        }
      }
      // gfm table heuristic: row with '|' then separator line
      if (line.includes("|") && i + 1 < ls.length && isTableSep(ls[i + 1] ?? "")) {
        let j = i + 2;
        while (j < ls.length) {
          const s = ls[j] ?? "";
          if (s.trim() === "") break;
          if (!s.includes("|")) break;
          j++;
        }
        out.push({ kind: "table", start: i, end: j - 1 });
        i = j;
        continue;
      }
      out.push({ kind: "normal", start: i, end: i });
      i++;
    }
    return out;
  }, []);

  const blocks = React.useMemo(() => buildBlocks(lines), [lines, buildBlocks]);

  // helper to render a single line (editing or preview)
  const renderLine = (line: string, idx: number) => {
    const isEditing = editingLine === idx;
    const cn = lineClassName?.(idx, isEditing) ?? "";
    if (isEditing) {
      return (
        <div key={idx} className={cn} data-line={idx}>
          <div
            ref={(node) => {
              activeRef.current = node;
              if (node) {
                node.setAttribute("data-plaintext-only", "true");
                if (node.textContent !== line) node.textContent = line;
              }
            }}
            contentEditable
            autoFocus
            tabIndex={0}
            suppressContentEditableWarning
            onKeyDown={(e) => onActiveKeyDown(e, idx)}
            onInput={() => onActiveInput(idx)}
            onClick={onActiveSelect}
            onKeyUp={onActiveSelect}
            style={{ minHeight: "1.25rem", lineHeight: "1.25rem" }}
            className={cx(
              "whitespace-pre-wrap break-words",
              activeLineClassName
            )}
            aria-label={`Editing line ${idx + 1}`}
          />
        </div>
      );
    }
    return (
      <div
        key={idx}
        className={cn}
        data-line={idx}
        onClick={() => {
          lastColRef.current = Math.min(lastColRef.current, (line ?? "").length);
          lastLineRef.current = idx;
          goToLine(idx, lastColRef.current);
        }}
        style={{ cursor: "text" }}
        aria-label={`Line ${idx + 1}`}
        tabIndex={0}
        onFocus={() => {
          lastLineRef.current = idx;
          goToLine(idx, lastColRef.current);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            lastColRef.current = Math.min(lastColRef.current, (line ?? "").length);
            goToLine(idx, lastColRef.current);
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            lastColRef.current = Math.min(lastColRef.current, (line ?? "").length);
            goToLine(Math.max(0, idx - 1), lastColRef.current);
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            lastColRef.current = Math.min(lastColRef.current, (line ?? "").length);
            goToLine(Math.min(lines.length - 1, idx + 1), lastColRef.current);
          }
        }}
      >
        {line.length === 0 ? (
          <div aria-hidden style={{ minHeight: "1.25rem", lineHeight: "1.25rem" }}>
            {"\u00A0"}
          </div>
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkBreaks]}
            rehypePlugins={rehypePlugins as any}
            components={markdownComponents}
          >
            {line}
          </ReactMarkdown>
        )}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cx(
        // whole-area styles (tailwind-overridable)
        "rounded-md bg-white p-3",
        className
      )}
      style={style}
      role="textbox"
      aria-label="Inline Markdown Editor"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.defaultPrevented) return;
        const idx = editingLine ?? lastLineRef.current ?? 0;
        if (e.key === "ArrowUp") {
          e.preventDefault();
          const target = Math.max(0, idx - 1);
          if (target !== idx) {
            goToLine(target, lastColRef.current);
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          const target = Math.min(lines.length - 1, idx + 1);
          if (target !== idx) {
            goToLine(target, lastColRef.current);
          }
        } else if (e.key === "Enter") {
          if (editingLine == null) {
            // no active line yet; start editing the last interacted line
            e.preventDefault();
            goToLine(idx, lastColRef.current);
          }
        }
      }}
    >
      <div className={previewClassName}>
        {blocks.map((b, bi) => {
          if (b.kind === "normal") {
            return renderLine(lines[b.start] ?? "", b.start);
          }
          // code/table blocks
          const isActiveInside =
            typeof editingLine === "number" && editingLine >= b.start && editingLine <= b.end;
          if (isActiveInside) {
            // while editing a line inside the block, fall back to per-line rendering
            return (
              <React.Fragment key={`block-${b.kind}-${b.start}`}>
                {Array.from({ length: b.end - b.start + 1 }).map((_, k) => {
                  const i = b.start + k;
                  return renderLine(lines[i] ?? "", i);
                })}
              </React.Fragment>
            );
          }
          const text = lines.slice(b.start, b.end + 1).join("\n");
          return (
            <div
              key={`block-${b.kind}-${b.start}`}
              data-block={b.kind}
              data-start={b.start}
              data-end={b.end}
              style={{ cursor: "text" }}
              tabIndex={0}
              onClick={() => {
                lastLineRef.current = b.start;
                goToLine(b.start, lastColRef.current);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  goToLine(b.start, lastColRef.current);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const target = Math.max(0, b.start - 1);
                  goToLine(target, lastColRef.current);
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const target = Math.min(lines.length - 1, b.end + 1);
                  goToLine(target, lastColRef.current);
                }
              }}
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkBreaks]}
                rehypePlugins={rehypePlugins as any}
                components={markdownComponents}
              >
                {text}
              </ReactMarkdown>
            </div>
          );
        })}
      </div>
    </div>
  );
};
