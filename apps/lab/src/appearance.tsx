import { Button, Dialog, TextField, Select, CopyButton } from "@pyahu/react";
import { createTheme, type Background } from "@pyahu/tokens/theme";

const palette = { blue: "#1754ee", teal: "#007362", red: "#ee1c27" };
export const defaults = {
  theme: "dark",
  accent: "blue",
  radius: "rounded",
  color: "#7d42db",
  density: "standard",
  background: "gradient" as Background,
};
export type Preferences = typeof defaults;
function validHex(value: string) {
  return /^#[0-9a-f]{6}$/i.test(value);
}
export function themeTokens({
  accent,
  color,
  background,
}: Preferences): Record<string, string> {
  // The default brand uses the original palette from the brand kit.
  if (accent === "blue" && background === "gradient") return {};
  const source =
    accent === "custom" ? color : palette[accent as keyof typeof palette];
  return createTheme(
    validHex(source) ? source : defaults.color,
    background === "neutral" ? "neutral" : "gradient",
  );
}
export function Appearance({
  draft,
  setDraft,
  onApply,
  onDismiss,
}: {
  draft: Preferences;
  setDraft: (draft: Preferences) => void;
  onApply: (prefs: Preferences) => void;
  onDismiss: () => void;
}) {
  const { accent, color, background } = draft;
  const valid = validHex(color);
  const custom = accent === "custom";
  const tokens = themeTokens(draft);
  const css =
    ".my-app[data-py-theme] {\n" +
    Object.entries(tokens)
      .map(([key, v]) => "  " + key + ": " + v + ";")
      .join("\n") +
    "\n  background-color: var(--py-page);\n  background-image: var(--py-page-image);\n  background-repeat: no-repeat;\n  color: var(--py-text);\n}";
  return (
    <Dialog title="Appearance" onDismiss={onDismiss}>
      <form
        className="appearance"
        onSubmit={(event) => {
          event.preventDefault();
          if (custom && !valid) return;
          onApply({ ...draft, color: valid ? color : defaults.color });
        }}
      >
        <Select
          label="Accent color"
          value={accent}
          onChange={(event) => {
            const accent = event.target.value;
            setDraft({
              ...draft,
              accent,
              background:
                accent === "red"
                  ? "neutral"
                  : accent === "custom"
                    ? background
                    : "gradient",
            });
          }}
        >
          <option value="blue">Pyahu blue</option>
          <option value="teal">Teal</option>
          <option value="red">Red</option>
          <option value="custom">Custom</option>
        </Select>
        {custom && (
          <div className="color-control">
            <TextField
              label="Brand color"
              value={color}
              maxLength={7}
              onChange={(event) =>
                setDraft({ ...draft, color: event.target.value })
              }
              error={valid ? undefined : "Use six hex digits after #."}
            />
            <input
              aria-label="Pick color"
              type="color"
              value={valid ? color : defaults.color}
              onChange={(event) =>
                setDraft({ ...draft, color: event.target.value })
              }
            />
          </div>
        )}
        <Select
          label="Background"
          value={background}
          onChange={(event) =>
            setDraft({ ...draft, background: event.target.value as Background })
          }
        >
          <option value="gradient">Brand gradient</option>
          <option value="neutral">Black &amp; white</option>
        </Select>
        <div className="appearance-pair">
          <Select
            label="Control corners"
            value={draft.radius}
            onChange={(event) =>
              setDraft({ ...draft, radius: event.target.value })
            }
          >
            <option value="rounded">Rounded</option>
            <option value="square">Square</option>
          </Select>
          <Select
            label="Density"
            value={draft.density}
            onChange={(event) =>
              setDraft({ ...draft, density: event.target.value })
            }
          >
            <option value="standard">Standard</option>
            <option value="compact">Compact</option>
          </Select>
        </div>
        <div className="appearance-pair">
          {["dark", "light"].map((mode) => (
            <div
              key={mode}
              className="theme-preview py-canvas"
              data-py-theme={mode}
              data-py-radius={draft.radius}
              style={{ ...tokens, display: "grid" }}
            >
              <span className="preview-label">
                {mode === "dark" ? "Dark" : "Light"}
              </span>
              <div className="preview-panel" aria-hidden="true">
                <span />
                <span />
                <i />
              </div>
            </div>
          ))}
        </div>
        <div className="appearance-footer">
          {(!custom || valid) && (
            <CopyButton
              value={css}
              label="Copy CSS"
              success="Copied"
              error="Clipboard unavailable"
            />
          )}
          <div className="actions">
            <Button variant="ghost" onClick={onDismiss}>
              Cancel
            </Button>
            <Button type="submit" disabled={custom && !valid}>
              Apply
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
