import { EditorView } from "@codemirror/view";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineMarkdownEditor } from "../src";

afterEach(cleanup);

describe("InlineMarkdownEditor", () => {
  it("renders an editable document and shows a placeholder for an empty value", () => {
    const { rerender } = render(
      <InlineMarkdownEditor value="" onChange={vi.fn()} placeholder="Write a note" />,
    );

    expect(screen.getByRole("textbox").getAttribute("contenteditable")).toBe("true");
    expect(screen.getByText("Write a note")).toBeDefined();

    rerender(
      <InlineMarkdownEditor value="Draft notes" onChange={vi.fn()} placeholder="Write a note" />,
    );

    expect(screen.getByText("Draft notes")).toBeDefined();
    expect(screen.queryByText("Write a note")).toBeNull();
  });

  it("passes the full updated document to onChange after a toolbar edit", () => {
    const onChange = vi.fn();
    function ControlledEditor() {
      const [value, setValue] = useState("Draft");

      return (
        <InlineMarkdownEditor
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
          toolbar
        />
      );
    }

    render(<ControlledEditor />);
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith("**bold text**Draft");
  });

  it("applies a parent-transformed edit without echoing it to onChange", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <InlineMarkdownEditor value="Draft" onChange={onChange} toolbar />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));

    const transformed = onChange.mock.calls[0][0].toUpperCase();
    rerender(<InlineMarkdownEditor value={transformed} onChange={onChange} toolbar />);

    const view = EditorView.findFromDOM(screen.getByRole("textbox"));
    expect(view?.state.doc.toString()).toBe("**BOLD TEXT**DRAFT");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("**bold text**Draft");
  });

  it("applies successive external values without firing onChange", () => {
    const onChange = vi.fn();
    const { rerender } = render(<InlineMarkdownEditor value="Draft" onChange={onChange} />);
    const view = EditorView.findFromDOM(screen.getByRole("textbox"));

    for (const value of ["", "Restored draft"]) {
      rerender(<InlineMarkdownEditor value={value} onChange={onChange} />);
      expect(view?.state.doc.toString()).toBe(value);
      expect(onChange).not.toHaveBeenCalled();
    }
  });

  it("keeps the same focused textbox and content when switching themes", () => {
    const props = { value: "Draft notes", onChange: vi.fn() };
    const { rerender } = render(<InlineMarkdownEditor {...props} theme="dark" />);
    const textbox = screen.getByRole("textbox");
    const editor = EditorView.findFromDOM(textbox);
    expect(editor?.state.facet(EditorView.darkTheme)).toBe(true);
    textbox.focus();

    rerender(<InlineMarkdownEditor {...props} theme="light" />);

    expect(screen.getByRole("textbox")).toBe(textbox);
    expect(document.activeElement).toBe(textbox);
    expect(editor?.state.facet(EditorView.darkTheme)).toBe(false);
    expect(textbox.textContent).toBe(props.value);
    expect(props.onChange).not.toHaveBeenCalled();
  });

  it("shows the image button only when the toolbar and an upload handler are provided", () => {
    const props = { value: "", onChange: vi.fn() };
    const onImageUpload = vi.fn(async () => "https://example.com/map.png");
    const { rerender } = render(<InlineMarkdownEditor {...props} toolbar />);
    const imageButton = { name: "Upload image" };

    expect(screen.queryByRole("button", imageButton)).toBeNull();

    rerender(<InlineMarkdownEditor {...props} toolbar onImageUpload={onImageUpload} />);

    expect(screen.getByRole("button", imageButton)).toBeDefined();

    rerender(<InlineMarkdownEditor {...props} onImageUpload={onImageUpload} />);

    expect(screen.queryByRole("button", imageButton)).toBeNull();
  });
});
