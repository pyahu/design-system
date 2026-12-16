import "./reference.css";
import { useState } from "react";
import { CopyButton } from "@pyahu/react";

// Use the running examples and published declarations as the single source.
const examples = import.meta.glob<string>(
  ["./examples/*.tsx", "./portal.tsx"],
  {
    query: "?raw",
    import: "default",
  },
);
const types = import.meta.glob<string>("../../../packages/*/dist/*.d.ts", {
  query: "?raw",
  import: "default",
});
export function Reference({
  module,
  guide,
  example = false,
}: {
  module: string;
  guide: string;
  example?: boolean;
}) {
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [failed, setFailed] = useState(false);
  async function load() {
    if (text) return;
    try {
      const names =
        module === "portal" ? ["portal", "layout"] : module.split(" ");
      const files = await Promise.all(
        names.map((name) =>
          types[
            Object.keys(types).find((path) =>
              path.endsWith("/" + name + ".d.ts"),
            ) ?? ""
          ](),
        ),
      );
      const source = example
        ? await examples[
            module === "portal"
              ? "./portal.tsx"
              : "./examples/" + module + ".tsx"
          ]()
        : "";
      setSource(source);
      setText(files.join("\n"));
    } catch {
      setFailed(true);
    }
  }
  return (
    <details
      className="reference"
      onToggle={(e) => {
        if (e.currentTarget.open) void load();
      }}
    >
      <summary>{example ? "Code and API" : "Usage and API"}</summary>
      <p>{guide}</p>
      {!text ? (
        <p>
          {failed
            ? "Could not load the reference. Reopen to retry."
            : "Loading…"}
        </p>
      ) : (
        <>
          {example && (
            <>
              <CopyButton
                label="Copy example"
                value={source}
                success="Copied"
                error="Select the code to copy it."
              />
              <pre>{source}</pre>
            </>
          )}
          <pre>{text}</pre>
        </>
      )}
    </details>
  );
}
