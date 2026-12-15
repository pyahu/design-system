import {
  useId,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";

export function Card({
  as: Element = "section",
  className = "",
  ...props
}: ComponentProps<"section"> & { as?: "section" | "article" }) {
  return <Element className={"py-card " + className} {...props} />;
}
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="py-page-header">
      <div>
        <h1>{title}</h1>
        {description && <div className="py-description">{description}</div>}
      </div>
      {actions}
    </div>
  );
}
export function AppShell({
  sidebar,
  children,
}: {
  sidebar: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="py-shell">
      <aside className="py-sidebar">{sidebar}</aside>
      <div className="py-content">{children}</div>
    </div>
  );
}
export function Navigation({
  label,
  items,
  current,
}: {
  label: string;
  items: readonly { label: string; href: string; icon?: ReactNode }[];
  current: string;
}) {
  return (
    <nav aria-label={label} className="py-navigation">
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={current === item.href ? "page" : undefined}
        >
          {item.icon}
          {item.label}
        </a>
      ))}
    </nav>
  );
}
export function Breadcrumbs({
  label,
  items,
  current,
}: {
  label: string;
  items: readonly { label: string; href: string }[];
  current: string;
}) {
  return (
    <nav className="py-breadcrumbs" aria-label={label}>
      {items.map((item) => (
        <span key={item.href}>
          <a href={item.href}>{item.label}</a>
          <span aria-hidden="true"> / </span>
        </span>
      ))}
      <span aria-current="page">{current}</span>
    </nav>
  );
}
export function Avatar({ name, src }: { name: string; src?: string }) {
  return (
    <span className="py-avatar" role="img" aria-label={name}>
      {src ? (
        <img src={src} alt="" />
      ) : (
        name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word.charAt(0))
          .join("")
          .toUpperCase()
      )}
    </span>
  );
}
export function Separator() {
  return <hr className="py-separator" />;
}
export function Tabs({
  label,
  items,
}: {
  label: string;
  items: readonly { label: string; content: ReactNode }[];
}) {
  const [selected, setSelected] = useState(0);
  const active = selected < items.length ? selected : 0;
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  return (
    <div className="py-tabs">
      <div role="tablist" aria-label={label} ref={list}>
        {items.map(({ label }, i) => (
          <button
            type="button"
            key={label}
            role="tab"
            id={id + "-tab-" + i}
            aria-controls={id + "-panel-" + i}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setSelected(i)}
            onKeyDown={(event) => {
              const last = items.length - 1;
              const targets: Record<string, number> = {
                ArrowLeft: i === 0 ? last : i - 1,
                ArrowRight: i === last ? 0 : i + 1,
                Home: 0,
                End: last,
              };
              if (!Object.hasOwn(targets, event.key)) return;
              event.preventDefault();
              const index = targets[event.key];
              setSelected(index);
              list.current?.querySelectorAll("button")[index]?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {items.map(({ label, content }, i) => (
        <div
          key={label}
          role="tabpanel"
          id={id + "-panel-" + i}
          aria-labelledby={id + "-tab-" + i}
          hidden={i !== active}
          tabIndex={0}
        >
          {content}
        </div>
      ))}
    </div>
  );
}
