"use client";
import { useImperativeHandle, useRef, type Ref, type ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

export type VirtualListHandle = { scrollToIndex: (index: number) => void };
export function VirtualList<T>({
  items,
  label,
  getKey,
  renderItem,
  estimateSize = 52,
  height = 360,
  overscan = 5,
  ref,
}: {
  items: readonly T[];
  label: string;
  getKey: (item: T) => string | number;
  renderItem: (item: T, index: number) => ReactNode;
  estimateSize?: number;
  height?: number;
  overscan?: number;
  ref?: Ref<VirtualListHandle>;
}) {
  const container = useRef<HTMLDivElement>(null);
  const list = useVirtualizer({
    count: items.length,
    getScrollElement: () => container.current,
    estimateSize: () => estimateSize,
    getItemKey: (index) => getKey(items[index]),
    overscan,
  });
  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex(index) {
        list.scrollToIndex(index, { align: "start" });
      },
    }),
    [list],
  );
  return (
    <div
      ref={container}
      tabIndex={0}
      role="region"
      aria-label={label}
      className="py-virtual"
      style={{ height }}
    >
      <div
        role="list"
        aria-label={label}
        style={{ height: list.getTotalSize(), position: "relative" }}
      >
        {list.getVirtualItems().map((row) => (
          <div
            role="listitem"
            key={row.key}
            aria-setsize={items.length}
            aria-posinset={row.index + 1}
            className="py-virtual-row"
            data-index={row.index}
            ref={list.measureElement}
            style={{ transform: "translateY(" + row.start + "px)" }}
          >
            {renderItem(items[row.index], row.index)}
          </div>
        ))}
      </div>
    </div>
  );
}
