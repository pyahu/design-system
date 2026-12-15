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
} from "lucide-react";
import { Card } from "@pyahu/react";
import "@pyahu/css/integrations.css";
import "./examples.css";

const examples = [
  {
    id: "charts",
    label: "Charts",
    icon: ChartNoAxesCombined,
    library: "Recharts",
    view: lazy(() => import("./charts")),
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: CalendarDays,
    library: "React DayPicker",
    view: lazy(() => import("./calendar")),
  },
  {
    id: "form",
    label: "Forms",
    icon: TextCursorInput,
    library: "React Hook Form + Zod",
    view: lazy(() => import("./form")),
  },
  {
    id: "virtual",
    label: "Virtual list",
    icon: Rows3,
    library: "TanStack Virtual",
    view: lazy(() => import("./virtual")),
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: Bell,
    library: "Sonner",
    view: lazy(() => import("./notifications")),
  },
  {
    id: "sortable",
    label: "Drag and drop",
    icon: GripVertical,
    library: "dnd kit",
    view: lazy(() => import("./sortable")),
  },
  {
    id: "editor",
    label: "Text editor",
    icon: SquarePen,
    library: "Tiptap",
    view: lazy(() => import("./editor")),
  },
];
export function Examples({ route }: { route: string }) {
  const active = examples.find((item) => route === "#components/" + item.id);
  const links = (
    <nav className="examples-nav" aria-label="Integrations">
      {examples.map(({ id, icon: Icon, label }) => (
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
        <div className="example-import">
          <code>@pyahu/react/{active.id}</code>
        </div>
      </div>
    </div>
  );
}
export function hasExample(route: string) {
  return examples.some((item) => route === "#components/" + item.id);
}
