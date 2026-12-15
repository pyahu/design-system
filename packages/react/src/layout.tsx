import type { ReactNode, ComponentProps } from "react";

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
