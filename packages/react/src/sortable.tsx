"use client";
import { type ReactNode } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { move, arrayMove } from "@dnd-kit/helpers";
import { Button } from "./controls.js";

type Item = { id: string | number };
type Controls = { drag: string; up: string; down: string };
function SortableRow({
  id,
  index,
  labels,
  count,
  children,
  shift,
}: Item & {
  index: number;
  labels: Controls;
  count: number;
  children: ReactNode;
  shift: (to: number) => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({ id, index });
  return (
    <li ref={ref} className="py-sortable-row" data-dragging={isDragging}>
      <Button
        ref={handleRef}
        variant="ghost"
        className="py-grip"
        aria-label={labels.drag}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="currentColor"
        >
          {[4, 9, 14].map((y) => (
            <g key={y}>
              <circle cx="6" cy={y} r="1.25" />
              <circle cx="12" cy={y} r="1.25" />
            </g>
          ))}
        </svg>
      </Button>
      <div>{children}</div>
      <Button
        variant="ghost"
        aria-label={labels.up}
        disabled={index === 0}
        onClick={() => shift(index - 1)}
      >
        ↑
      </Button>
      <Button
        variant="ghost"
        aria-label={labels.down}
        disabled={index === count - 1}
        onClick={() => shift(index + 1)}
      >
        ↓
      </Button>
    </li>
  );
}
export function SortableList<T extends Item>({
  items,
  label,
  controls,
  renderItem,
  onChange,
}: {
  items: T[];
  label: string;
  controls: (item: T) => Controls;
  renderItem: (item: T, index: number) => ReactNode;
  onChange: (items: T[]) => void;
}) {
  return (
    <DragDropProvider
      onDragEnd={(event) => {
        if (!event.canceled) onChange(move(items, event));
      }}
    >
      <ol aria-label={label} className="py-sortable">
        {items.map((item, index) => (
          <SortableRow
            id={item.id}
            key={item.id}
            labels={controls(item)}
            index={index}
            count={items.length}
            shift={(to) => onChange(arrayMove(items, index, to))}
          >
            {renderItem(item, index)}
          </SortableRow>
        ))}
      </ol>
    </DragDropProvider>
  );
}
