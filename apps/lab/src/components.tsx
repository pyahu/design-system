import { useState } from "react";
import { Button, Badge, Dialog, Select, TextField } from "@pyahu/react";

export function Components() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("New project");
  const [variant, setVariant] = useState<"primary" | "secondary" | "ghost">(
    "primary",
  );
  const caption = value.trim();
  return (
    <>
      <div className="intro">
        <div>
          <h1>Components</h1>
          <p>
            Try the controls used in Projects. Change the theme with Appearance.
          </p>
        </div>
      </div>
      <div className="catalog">
        <section className="card">
          <h2>TextField &amp; Select</h2>
          <TextField
            label="Button label"
            value={value}
            maxLength={30}
            onChange={(event) => setValue(event.target.value)}
            error={!caption ? "Enter a label for the button." : undefined}
          />
          <Select
            label="Button variant"
            value={variant}
            onChange={(event) =>
              setVariant(event.target.value as typeof variant)
            }
          >
            {["primary", "secondary", "ghost"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Select>
        </section>
        <section className="card">
          <h2>Button &amp; Dialog</h2>
          <p>Use the button to open a dialog.</p>
          <div>
            <Button
              variant={variant}
              disabled={!caption}
              onClick={() => setOpen(true)}
            >
              {caption || "No label"}
            </Button>
          </div>
          <code>
            {'<Button variant="' +
              variant +
              '" onClick={openDialog}>{' +
              JSON.stringify(caption) +
              "}</Button>"}
          </code>
        </section>
        <section className="card">
          <h2>Badge</h2>
          <p>Use a short label to explain each status.</p>
          <div className="badges">
            <Badge tone="positive">Active</Badge>
            <Badge>Draft</Badge>
            <Badge tone="warning">Paused</Badge>
          </div>
        </section>
      </div>
      {open && (
        <Dialog title={caption} onDismiss={() => setOpen(false)}>
          <p>Press Escape or use the close button to return to the preview.</p>
          <div className="actions">
            <Button onClick={() => setOpen(false)}>Close</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
