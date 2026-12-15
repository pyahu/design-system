import { useState, useRef } from "react";
import { Card, Badge, Button, Dialog, TextField, Select } from "@pyahu/react";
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

const tones = {
  Active: "positive",
  Draft: "neutral",
  Paused: "warning",
} as const;
const icons = [Orbit, Layers, Box, Workflow, Braces, Hexagon];
type Project = {
  id: number;
  name: string;
  description: string;
  status: keyof typeof tones;
};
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
const statuses = Object.keys(tones);
const options = statuses.map((status) => (
  <option key={status}>{status}</option>
));

function ProjectEditor({
  project,
  projects,
  onSave,
  onDismiss,
}: {
  project: Project;
  projects: Project[];
  onSave: (project: Project) => void;
  onDismiss: () => void;
}) {
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const isNew = !project.id;
  return (
    <Dialog
      title={isNew ? "New project" : "Edit project"}
      onDismiss={onDismiss}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const name = String(data.get("name")).trim();
          const duplicate = projects.some(
            (p) =>
              p.id !== project.id &&
              p.name.toLowerCase() === name.toLowerCase(),
          );
          if (!name || duplicate) {
            setError(
              !name
                ? "Enter a project name."
                : "A project with this name already exists.",
            );
            input.current?.focus();
            return;
          }
          onSave({
            id: project.id || Math.max(0, ...projects.map((p) => p.id)) + 1,
            name,
            description: String(data.get("description")).trim(),
            status: data.get("status") as Project["status"],
          });
        }}
      >
        <TextField
          label="Project name"
          name="name"
          ref={input}
          required
          maxLength={54}
          error={error}
          defaultValue={project.name}
          onChange={() => setError("")}
        />
        <TextField
          label="Description (optional)"
          name="description"
          maxLength={120}
          defaultValue={project.description}
        />
        <Select label="Status" name="status" defaultValue={project.status}>
          {options}
        </Select>
        <div className="actions">
          <Button variant="ghost" onClick={onDismiss}>
            Cancel
          </Button>
          <Button type="submit">
            {isNew ? "Create project" : "Save changes"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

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
          onClick={() =>
            setEditing({ id: 0, name: "", description: "", status: "Draft" })
          }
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
                  onClick={() => setEditing(p)}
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
            setMessage(project.name + (editing.id ? " updated." : " created."));
            setEditing(undefined);
          }}
        />
      )}
    </>
  );
}
