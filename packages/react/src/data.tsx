import {
  useEffect,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import { Button } from "./controls.js";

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
export function Pagination({
  label,
  previous,
  next,
  page,
  pages,
  onChange,
}: {
  label: string;
  previous: string;
  next: string;
  page: number;
  pages: number;
  onChange: (n: number) => void;
}) {
  return (
    <nav className="py-pagination" aria-label={label}>
      <Button
        variant="ghost"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        {previous}
      </Button>
      <span aria-live="polite">
        {page} / {pages}
      </span>
      <Button
        variant="ghost"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        {next}
      </Button>
    </nav>
  );
}
export function KeyValueList({
  items,
}: {
  items: readonly { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="py-values">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Progress({
  label,
  value,
  max = 100,
}: {
  label: string;
  value?: number;
  max?: number;
}) {
  return (
    <label className="py-progress">
      {label}
      <progress max={max} value={value} />
    </label>
  );
}
export function Skeleton() {
  return <span className="py-skeleton" aria-hidden="true" />;
}
export function InlineNotice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "positive" | "info" | "warning" | "danger";
}) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={"py-notice py-tone-" + tone}
    >
      {children}
    </div>
  );
}
export function DataState({
  state,
  title,
  description,
  action,
}: {
  state:
    | "loading"
    | "empty"
    | "error"
    | "denied"
    | "stale"
    | "unknown"
    | "unsupported";
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="py-state" data-state={state}>
      <div role={state === "error" ? "alert" : "status"}>
        <strong>{title}</strong>
        {description && <div className="py-description">{description}</div>}
        {state === "loading" && <Skeleton />}
      </div>
      {action}
    </div>
  );
}
export function CopyButton({
  value,
  label,
  success,
  error,
}: {
  value: string;
  label: string;
  success: string;
  error: string;
}) {
  const [result, setResult] = useState("");
  useEffect(() => {
    if (!result) return;
    const timeout = setTimeout(() => setResult(""), 3000);
    return () => clearTimeout(timeout);
  }, [result]);
  return (
    <span className="py-copy">
      <Button
        variant="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setResult(success);
          } catch {
            setResult(error);
          }
        }}
      >
        {label}
      </Button>
      <span role="status">{result}</span>
    </span>
  );
}
