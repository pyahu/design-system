import { Reference } from "../reference";
import { lazy, Suspense } from "react";
import {
  ChartNoAxesCombined,
  CalendarDays,
  TextCursorInput,
  Rows3,
  Bell,
  GripVertical,
  SquarePen,
  ChevronLeft,
  ListFilter,
  PanelsTopLeft,
} from "lucide-react";
import { Card } from "@pyahu/react";
import "@pyahu/css/integrations.css";
import "./examples.css";

const examples = [
  {
    id: "combobox",
    entry: "@pyahu/react/combobox",
    label: "Combobox",
    icon: ListFilter,
    library: "Base UI",
    view: lazy(() => import("./combobox")),
    guide:
      "Search long lists. Use arrows and Enter to select, Escape to close and Backspace to remove the last choice. Supply translated labels for removing items.",
  },
  {
    id: "charts",
    entry: "@pyahu/charts",
    guide:
      "Keep units in the series label and provide a table for exact values. Use the arrow keys to inspect points.",
    label: "Charts",
    icon: ChartNoAxesCombined,
    library: "Recharts",
    view: lazy(() => import("./charts")),
  },
  {
    id: "calendar",
    entry: "@pyahu/calendar",
    guide:
      "Use the arrow keys to move and Enter to select. Pass locale and weekStartsOn for your audience.",
    label: "Calendar",
    icon: CalendarDays,
    library: "React DayPicker",
    view: lazy(() => import("./calendar")),
  },
  {
    id: "form",
    entry: "@pyahu/forms",
    guide:
      "Keep field values after a failed submit. Try taken@example.com to see a simulated server error.",
    label: "Forms",
    icon: TextCursorInput,
    library: "React Hook Form + Zod",
    view: lazy(() => import("./form")),
  },
  {
    id: "virtual",
    entry: "@pyahu/data/virtual",
    guide:
      "Use stable keys and a meaningful list label. Tab to the list and scroll with Page Down.",
    label: "Virtual list",
    icon: Rows3,
    library: "TanStack Virtual",
    view: lazy(() => import("./virtual")),
  },
  {
    id: "notifications",
    entry: "@pyahu/react/notifications",
    guide:
      "Provide an alternative way to undo important actions after a toast expires.",
    label: "Notifications",
    icon: Bell,
    library: "Sonner",
    view: lazy(() => import("./notifications")),
  },
  {
    id: "sortable",
    entry: "@pyahu/react/sortable",
    guide:
      "Use Space to pick up, arrows to move and Escape to cancel. Keep the move buttons for touch users.",
    label: "Drag and drop",
    icon: GripVertical,
    library: "dnd kit",
    view: lazy(() => import("./sortable")),
  },
  {
    id: "editor",
    entry: "@pyahu/editor",
    guide:
      "Keep the draft as JSON. Use a new key to reset the editor when switching documents.",
    label: "Text editor",
    icon: SquarePen,
    library: "Tiptap",
    view: lazy(() => import("./editor")),
  },
];
export function Examples({
  route,
  query = "",
}: {
  route: string;
  query?: string;
}) {
  const active = examples.find((item) => route === "#components/" + item.id);
  const links = (
    <nav className="examples-nav" aria-label="Integrations">
      {route === "#components" &&
        [
          "Portal",
          "AppShell",
          "Sidebar",
          "AppSwitcher",
          "OrganizationSwitcher",
          "UserMenu",
          "Breadcrumbs",
          "NotificationCenter",
          "PermissionDenied",
          "SessionExpired",
        ].some((name) =>
          name.toLowerCase().includes(query.replaceAll(" ", "")),
        ) && (
          <a href="#portal">
            <PanelsTopLeft aria-hidden="true" />
            Portal controls
          </a>
        )}
      {examples
        .filter((x) =>
          (x.label + " " + x.library + " " + x.guide)
            .toLowerCase()
            .includes(query),
        )
        .map(({ id, icon: Icon, label }) => (
          <a
            key={id}
            href={"#components/" + id}
            aria-current={active?.id === id ? "page" : undefined}
          >
            <Icon aria-hidden="true" />
            {label}
          </a>
        ))}
    </nav>
  );
  if (!active) return links;
  const View = active.view;
  return (
    <div className="examples-layout">
      <aside>
        <a className="examples-back" href="#components">
          <ChevronLeft /> All components
        </a>
        {links}
      </aside>
      <div className="example-content">
        <div className="example-title">
          <h1>{active.label}</h1>
          <span>{active.library}</span>
        </div>
        <Card key={active.id} className="example-demo" data-example={active.id}>
          <Suspense fallback={<p role="status">Loading…</p>}>
            <View />
          </Suspense>
        </Card>
        <Reference
          key={"ref-" + active.id}
          module={active.id}
          example
          guide={active.guide}
        />
        <div className="example-import">
          <code>{active.entry}</code>
        </div>
      </div>
    </div>
  );
}
export function hasExample(route: string) {
  return examples.some((item) => route === "#components/" + item.id);
}
