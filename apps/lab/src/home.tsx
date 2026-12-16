import "./site";
import { useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import { Button, Card, Select, Switch, Badge } from "@pyahu/react";
import { createTheme } from "@pyahu/tokens/theme";
import { Check, Layers3, RotateCcw } from "lucide-react";
const colors = [
  ["Blue", "#1754ee"],
  ["Green", "#007362"],
  ["Red", "#ee1c27"],
  ["Violet", "#7544ce"],
];
function Demo() {
  const [color, setColor] = useState(0);
  const [environment, setEnvironment] = useState("Staging");
  const [notify, setNotify] = useState(true);
  const [saved, setSaved] = useState(false);
  const [name, hex] = colors[color];
  return (
    <div
      className="preview"
      style={
        color
          ? (createTheme(
              hex,
              color === 2 ? "neutral" : "gradient",
            ) as CSSProperties)
          : undefined
      }
    >
      <div className="sample-bar">
        <span className="eyebrow">Live preview</span>
        <div role="group" aria-label="Accent color" className="swatches">
          {colors.map(([label, fill], i) => (
            <button
              type="button"
              key={label}
              aria-label={label}
              aria-pressed={i === color}
              style={{ background: fill }}
              onClick={() => setColor(i)}
            >
              {color === i && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
      <Card className="example">
        <div className="sample-bar">
          <div className="sample-name">
            <span>
              <Layers3 size={21} />
            </span>
            <h2>Project settings</h2>
          </div>
          <Badge tone="positive">Active</Badge>
        </div>
        <Select
          label="Environment"
          value={environment}
          onChange={(e) => {
            setEnvironment(e.target.value);
            setSaved(false);
          }}
        >
          <option>Development</option>
          <option>Staging</option>
          <option>Production</option>
        </Select>
        <Switch
          label="Deployment notifications"
          checked={notify}
          onChange={(e) => {
            setNotify(e.target.checked);
            setSaved(false);
          }}
        />
        <div className="sample-bar actions">
          <Button
            variant="ghost"
            onClick={() => {
              setColor(0);
              setEnvironment("Staging");
              setNotify(true);
              setSaved(false);
            }}
          >
            <RotateCcw size={15} /> Reset
          </Button>
          <Button onClick={() => setSaved(true)}>
            {saved ? "Saved" : "Save changes"}
          </Button>
        </div>
      </Card>
      <div className="sample-bar caption" role="status">
        {saved
          ? "Saved in this preview · " + environment
          : name + " · " + hex.toUpperCase()}
        <a href="/lab/">Open UI Lab →</a>
      </div>
    </div>
  );
}
if (/^#(projects|components|patterns|console|portal)(\/|$)/.test(location.hash))
  location.replace("/lab/" + location.hash);
createRoot(document.getElementById("preview")!).render(<Demo />);
