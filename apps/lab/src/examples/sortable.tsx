import { useState } from "react";
import { Button } from "@pyahu/react";
import { SortableList } from "@pyahu/react/sortable";
const initial = [
  "Run tests",
  "Build packages",
  "Check accessibility",
  "Review changes",
  "Publish release",
].map((name, index) => ({ id: String(index + 1), name }));
export default function SortableDemo() {
  const [items, setItems] = useState(initial);
  return (
    <>
      <div>
        <h2>Release checklist</h2>
        <p>
          Drag a handle or use the arrow buttons. With a handle focused, press
          Space to pick up, arrows to move and Space to drop. Escape cancels.
        </p>
      </div>
      <SortableList
        label="Release checklist"
        items={items}
        onChange={setItems}
        controls={(item) => ({
          drag: "Reorder " + item.name,
          up: "Move " + item.name + " up",
          down: "Move " + item.name + " down",
        })}
        renderItem={(item, index) => (
          <span>
            <code>{String(index + 1).padStart(2, "0")} </code>
            {item.name}
          </span>
        )}
      />
      <div>
        <Button variant="secondary" onClick={() => setItems(initial)}>
          Reset order
        </Button>
      </div>
    </>
  );
}
