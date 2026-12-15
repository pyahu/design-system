import type { ComponentProps } from "react";
export * from "./layout.js";

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & {
  tone?: "neutral" | "positive" | "warning" | "danger" | "info";
}) {
  return (
    <span
      className={
        "py-badge py-badge--" + tone + (className ? " " + className : "")
      }
      {...props}
    />
  );
}

export function Table({
  caption,
  children,
  ...props
}: Omit<ComponentProps<"table">, "className"> & { caption: string }) {
  return (
    <div
      className="py-table-wrap"
      tabIndex={0}
      role="region"
      aria-label={caption}
    >
      <table className="py-table" {...props}>
        <caption>{caption}</caption>
        {children}
      </table>
    </div>
  );
}
