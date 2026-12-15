import { useState } from "react";
import { RichTextEditor, type JSONContent } from "@pyahu/react/editor";
import { CopyButton } from "@pyahu/react";
const initial: JSONContent = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 2 },
      content: [{ type: "text", text: "What changed" }],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "The dashboard now remembers your theme. " },
        {
          type: "text",
          marks: [{ type: "bold" }],
          text: "Try editing these notes.",
        },
      ],
    },
  ],
};
export default function EditorDemo() {
  const [doc, setDoc] = useState(initial);
  const json = JSON.stringify(doc, null, 2);
  return (
    <>
      <div>
        <h2>Release notes</h2>
        <p>
          Format a draft and inspect its document data. Leaving this example
          resets the draft.
        </p>
      </div>
      <RichTextEditor
        label="Release notes"
        defaultValue={initial}
        onChange={setDoc}
        labels={{
          format: "Formatting",
          bold: "Bold",
          italic: "Italic",
          heading: "Heading 2",
          list: "Bullet list",
          undo: "Undo",
          redo: "Redo",
        }}
      />
      <details className="py-disclosure">
        <summary>Document JSON</summary>
        <pre className="example-json">{json}</pre>
        <CopyButton
          value={json}
          label="Copy JSON"
          success="Copied"
          error="Select the JSON above to copy it."
        />
      </details>
    </>
  );
}
