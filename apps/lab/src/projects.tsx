import { statuses, type Project } from "./project";
import { useState, lazy, Suspense } from "react";
import { Card, Badge, Button } from "@pyahu/react";
import {
  Box,
  Orbit,
  Layers,
  Workflow,
  Braces,
  Hexagon,
  Plus,
  Pencil,
  Search,
  ListFilter,
  SearchX,
} from "lucide-react";

const ProjectEditor = lazy(() => import("./project-editor"));
const tones = {
  Active: "positive",
  Draft: "neutral",
  Paused: "warning",
} as const;
const icons = [Orbit, Layers, Box, Workflow, Braces, Hexagon];
export const examples: Project[] = [
  {
    id: 1,
    name: "Orbit",
    description: "Track releases and deployment history across environments.",
    status: "Active",
  },
  {
    id: 2,
    name: "Atlas",
    description:
      "A searchable library of engineering guides and team decisions.",
    status: "Active",
  },
  {
    id: 3,
    name: "Parcel",
    description: "Preview packages and review changes before publishing.",
    status: "Draft",
  },
  {
    id: 4,
    name: "Relay",
    description:
      "Route incoming events to the right team and replay failed deliveries.",
    status: "Paused",
  },
  {
    id: 5,
    name: "Syntax",
    description: "Build and share code snippets with runnable examples.",
    status: "Active",
  },
  {
    id: 6,
    name: "Forma",
    description: "Collect feedback on early prototypes from the design team.",
    status: "Draft",
  },
];

export function Projects({
  projects,
  onChange,
}: {
  projects: Project[];
  onChange: (projects: Project[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Project>();
  const [message, setMessage] = useState("");
  const results = projects.filter(
    (p) =>
      (!status || status === p.status) &&
      (p.name + " " + p.description)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function clearFilters() {
    setQuery("");
    setStatus("");
  }
  return (
    <>
      <div className="intro">
        <div>
          <h1>
            Projects <span>{projects.length}</span>
          </h1>
          <p>Create and manage projects in this browser.</p>
        </div>
        <Button
          onClick={(e) => {
            e.currentTarget.focus();
            setEditing({ id: 0, name: "", description: "", status: "Draft" });
          }}
        >
          <Plus />
          New project
        </Button>
      </div>
      <div className="toolbar">
        <div className="search">
          <Search />
          <input
            className="py-control"
            type="search"
            aria-label="Search projects"
            placeholder="Search projects"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="filters" role="group" aria-label="Filter by status">
          <ListFilter />
          {["", ...statuses].map((value) => (
            <Button
              variant="ghost"
              key={value}
              aria-pressed={status === value}
              onClick={() => setStatus(value)}
            >
              {value || "All"}
            </Button>
          ))}
        </div>
      </div>
      <span className="sr-only" role="status">
        {message}
      </span>
      <span className="sr-only" role="status">
        {results.length} projects found
      </span>
      <div className="grid">
        {results.map((p) => {
          const index = (p.id - 1) % icons.length;
          const Icon = icons[index];
          return (
            <Card as="article" className="card" key={p.id}>
              <div className="row">
                <span className={"tile tile-" + index}>
                  <Icon />
                </span>
                <Badge tone={tones[p.status]}>{p.status}</Badge>
              </div>
              <h2>{p.name}</h2>
              <p>{p.description || "No description yet."}</p>
              <div className="row meta">
                <code>PRJ-{String(p.id).padStart(3, "0")}</code>
                <Button
                  aria-label={"Edit " + p.name}
                  variant="ghost"
                  onClick={(e) => {
                    e.currentTarget.focus();
                    setEditing(p);
                  }}
                >
                  <Pencil />
                  Edit
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
      {!results.length && (
        <div className="empty">
          <SearchX />
          <h2>No matching projects</h2>
          <Button variant="secondary" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      )}
      {editing && (
        <Suspense fallback={<span role="status">Loading…</span>}>
          <ProjectEditor
            project={editing}
            projects={projects}
            onDismiss={() => setEditing(undefined)}
            onSave={(project) => {
              onChange(
                editing.id
                  ? projects.map((p) => (p.id === project.id ? project : p))
                  : [project, ...projects],
              );
              clearFilters();
              setMessage(
                project.name + (editing.id ? " updated." : " created."),
              );
              setEditing(undefined);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
