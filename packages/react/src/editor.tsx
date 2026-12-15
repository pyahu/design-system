"use client";
import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/core";
import { Button } from "./controls.js";

export type { JSONContent } from "@tiptap/core";
type Labels = {
  format: string;
  bold: string;
  italic: string;
  heading: string;
  list: string;
  undo: string;
  redo: string;
};
export function RichTextEditor({
  label,
  labels,
  defaultValue,
  onChange,
}: {
  label: string;
  labels: Labels;
  defaultValue?: JSONContent;
  onChange?: (doc: JSONContent) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: false })],
    content: defaultValue,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-label": label,
        "aria-multiline": "true",
        class: "py-editor-content",
      },
    },
    onUpdate: ({ editor }) => onChange?.(editor.getJSON()),
  });
  const marks = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e?.isActive("bold"),
      italic: e?.isActive("italic"),
      heading: e?.isActive("heading", { level: 2 }),
      list: e?.isActive("bulletList"),
      undo: e?.can().undo(),
      redo: e?.can().redo(),
    }),
  });
  if (!editor) return <div className="py-editor" aria-busy="true" />;
  return (
    <div className="py-editor">
      <div role="group" aria-label={labels.format} className="py-format">
        <Button
          variant="ghost"
          aria-label={labels.bold}
          aria-pressed={marks?.bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
        </Button>
        <Button
          variant="ghost"
          aria-label={labels.italic}
          aria-pressed={marks?.italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
        </Button>
        <Button
          variant="ghost"
          aria-label={"H2 · " + labels.heading}
          aria-pressed={marks?.heading}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          H2
        </Button>
        <Button
          variant="ghost"
          aria-pressed={marks?.list}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          {labels.list}
        </Button>
        <Button
          variant="ghost"
          disabled={!marks?.undo}
          onClick={() => editor.chain().focus().undo().run()}
        >
          {labels.undo}
        </Button>
        <Button
          variant="ghost"
          disabled={!marks?.redo}
          onClick={() => editor.chain().focus().redo().run()}
        >
          {labels.redo}
        </Button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
