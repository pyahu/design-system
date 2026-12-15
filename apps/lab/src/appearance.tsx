import { useState } from "react";
import { Button, Dialog, TextField, Select, CopyButton } from "@pyahu/react";
import { createAccent } from "@pyahu/tokens/theme";

export const defaults = {
  theme: "dark",
  accent: "blue",
  radius: "rounded",
  color: "#7d42db",
  density: "standard",
};
export type Preferences = typeof defaults;
export function Appearance({
  prefs,
  onApply,
  onDismiss,
}: {
  prefs: Preferences;
  onApply: (prefs: Preferences) => void;
  onDismiss: () => void;
}) {
  const [accent, setAccent] = useState(prefs.accent);
  const [color, setColor] = useState(prefs.color);
  const valid = /^#[0-9a-f]{6}$/i.test(color);
  const custom = accent === "custom";
  const tokens = custom && valid ? createAccent(color) : {};
  const css =
    ".my-app[data-py-theme] {\n" +
    Object.entries(tokens)
      .map(([key, v]) => "  " + key + ": " + v + ";")
      .join("\n") +
    "\n}";
  return (
    <Dialog title="Appearance" onDismiss={onDismiss}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (custom && !valid) return;
          const data = new FormData(event.currentTarget);
          onApply({
            ...prefs,
            accent,
            color: valid ? color : prefs.color,
            radius: String(data.get("radius")),
            density: String(data.get("density")),
          });
        }}
      >
        <Select
          label="Accent color"
          value={accent}
          onChange={(event) => setAccent(event.target.value)}
        >
          <option value="blue">Pyahu blue</option>
          <option value="teal">Teal</option>
          <option value="custom">Custom</option>
        </Select>
        {custom && (
          <div className="color-control">
            <TextField
              label="Brand color"
              value={color}
              maxLength={7}
              onChange={(event) => setColor(event.target.value)}
              error={valid ? undefined : "Use six hex digits after #."}
            />
            <input
              aria-label="Pick color"
              type="color"
              value={valid ? color : defaults.color}
              onChange={(event) => setColor(event.target.value)}
            />
          </div>
        )}
        {custom && valid && (
          <div
            className="row theme-preview"
            data-py-theme={prefs.theme}
            style={{ ...tokens, display: "flex" }}
          >
            <span className="preview-fill">Aa</span>
            <span className="preview-text">Selected</span>
            <CopyButton
              value={css}
              label="Copy CSS"
              success="Copied"
              error="Clipboard unavailable"
            />
          </div>
        )}
        <Select
          name="radius"
          label="Control corners"
          defaultValue={prefs.radius}
        >
          <option value="rounded">Rounded</option>
          <option value="square">Square</option>
        </Select>
        <Select name="density" label="Density" defaultValue={prefs.density}>
          <option value="standard">Standard</option>
          <option value="compact">Compact</option>
        </Select>
        <div className="actions">
          <Button variant="ghost" onClick={onDismiss}>
            Cancel
          </Button>
          <Button type="submit" disabled={custom && !valid}>
            Apply
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
