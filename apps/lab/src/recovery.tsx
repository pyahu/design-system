import {
  Component,
  useState,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { Button } from "@pyahu/react";
import { statuses, type Project } from "./project";
import { defaults, type Preferences } from "./appearance";

export function validProjects(value: unknown): value is Project[] {
  const ids = new Set<number>();
  return (
    Array.isArray(value) &&
    value.every((p) => {
      if (
        !p ||
        !Number.isSafeInteger(p.id) ||
        p.id < 1 ||
        ids.has(p.id) ||
        typeof p.name !== "string" ||
        !p.name.trim() ||
        typeof p.description !== "string" ||
        !statuses.includes(p.status)
      )
        return false;
      ids.add(p.id);
      return true;
    })
  );
}
export function validPreferences(
  value: unknown,
): value is Partial<Preferences> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const p = { ...defaults, ...value };
  return (
    ["dark", "light"].includes(p.theme) &&
    ["red", "blue", "teal", "custom"].includes(p.accent) &&
    ["standard", "compact"].includes(p.density) &&
    ["rounded", "square"].includes(p.radius) &&
    ["gradient", "neutral"].includes(p.background) &&
    typeof p.color === "string" &&
    /^#[a-f0-9]{6}$/i.test(p.color)
  );
}
export function useLocal<T>(
  key: string,
  initial: T,
  valid: (v: unknown) => v is T,
) {
  const [stored, setStored] = useState(() => {
    try {
      const data = localStorage.getItem(key);
      if (data === null) return { value: initial, blocked: false };
      const value: unknown = JSON.parse(data);
      if (valid(value)) return { value, blocked: false };
    } catch {
      /* Keep the original entry until the user chooses to replace it. */
    }
    return { value: initial, blocked: true };
  });
  function save(next: T, replace = false) {
    try {
      if (!stored.blocked || replace) {
        localStorage.setItem(key, JSON.stringify(next));
        setStored({ value: next, blocked: false });
        return;
      }
    } catch {
      /* Keep this session usable if storage is unavailable. */
    }
    setStored({ value: next, blocked: true });
  }
  return [stored.value, save, stored.blocked] as const;
}

export class ViewBoundary extends Component<{
  route: string;
  children: ReactNode;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidUpdate(previous: Readonly<{ route: string }>) {
    if (previous.route !== this.props.route && this.state.failed)
      this.setState({ failed: false });
  }
  render() {
    return this.state.failed ? (
      <section role="alert">
        <h1>Unable to open this view</h1>
        <p>Check your connection or open another section.</p>
        <Button onClick={() => location.reload()}>Reload page</Button>
      </section>
    ) : (
      this.props.children
    );
  }
}

// Mount inside Suspense so the heading exists before moving focus.
export function PageFocus({ route }: { route: string }) {
  const previous = useRef(route);
  useLayoutEffect(() => {
    const heading = document.querySelector<HTMLElement>("main h1");
    if (!heading) return;
    document.title =
      heading.firstChild?.textContent?.trim() + " · Pyahu UI Lab";
    if (previous.current !== route) {
      const back =
        route === "#components" && previous.current.startsWith("#components/");
      const link = back
        ? Array.from(
            document.querySelectorAll<HTMLAnchorElement>("main a"),
          ).find((a) => a.hash === previous.current)
        : null;
      heading.tabIndex = -1;
      (link ?? heading).focus();
      previous.current = route;
    }
  }, [route]);
  return null;
}
