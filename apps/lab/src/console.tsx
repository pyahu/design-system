import { DataTable, useDataTable, type DataColumn } from "@pyahu/data";
import { useMemo, useState } from "react";
import {
  AppShell,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CopyButton,
  DataState,
  Dialog,
  InlineNotice,
  KeyValueList,
  Navigation,
  PageHeader,
  Pagination,
  Progress,
  Select,
  Separator,
  Tabs,
} from "@pyahu/react";
import {
  Activity,
  Boxes,
  ChevronRight,
  Cpu,
  Database,
  GitBranch,
  HardDrive,
  Layers,
  Search,
  Server,
  Workflow,
} from "lucide-react";

const nav = [
  { label: "Applications", href: "#console", icon: <Boxes /> },
  { label: "Releases", href: "#console/releases", icon: <Workflow /> },
  { label: "Resources", href: "#console/resources", icon: <Cpu /> },
];
const apps = [
  {
    name: "gateway",
    type: "HTTP service",
    version: "2.8.1",
    commit: "3c7b91a",
    status: "Running",
    replicas: 3,
    cpu: 24,
  },
  {
    name: "catalog",
    type: "HTTP service",
    version: "1.4.0",
    commit: "85c31d4",
    status: "Running",
    replicas: 2,
    cpu: 48,
  },
  {
    name: "notifications",
    type: "Worker",
    version: "3.0.2",
    commit: "642ed95",
    status: "Updating",
    replicas: 2,
    cpu: 16,
  },
  {
    name: "search",
    type: "HTTP service",
    version: "1.6.1",
    commit: "f15ab39",
    status: "Running",
    replicas: 2,
    cpu: 32,
  },
  {
    name: "reports",
    type: "Scheduled job",
    version: "2.0.0",
    commit: "a82e159",
    status: "Paused",
    replicas: 0,
    cpu: 0,
  },
  {
    name: "inventory",
    type: "Worker",
    version: "2.1.1",
    commit: "43ce7b9",
    status: "Running",
    replicas: 1,
    cpu: 27,
  },
  {
    name: "events",
    type: "Worker",
    version: "1.0.3",
    commit: "c52bbf9",
    status: "Running",
    replicas: 2,
    cpu: 9,
  },
] as const;
const staging = [apps[0], apps[2], apps[4]];
const tones = {
  Running: "positive",
  Updating: "info",
  Paused: "warning",
} as const;
type Application = (typeof apps)[number];
function Details({
  app,
  environment,
  close,
}: {
  app: Application;
  environment: string;
  close: () => void;
}) {
  return (
    <Dialog placement="end" title={app.name} onDismiss={close}>
      <div className="detail">
        <Badge tone={tones[app.status]}>{app.status}</Badge>
        <Tabs
          label="Application details"
          items={[
            {
              label: "Overview",
              content: (
                <KeyValueList
                  items={[
                    { label: "Environment", value: environment },
                    { label: "Type", value: app.type },
                    { label: "Version", value: "v" + app.version },
                    { label: "Replicas", value: app.replicas },
                    { label: "CPU", value: app.cpu + "%" },
                  ]}
                />
              ),
            },
            {
              label: "Release",
              content: (
                <>
                  <KeyValueList
                    items={[
                      { label: "Commit", value: <code>{app.commit}</code> },
                      {
                        label: "Image",
                        value: <code>{app.name + ":" + app.version}</code>,
                      },
                    ]}
                  />
                  <Separator />
                  <CopyButton
                    label="Copy image"
                    value={app.name + ":" + app.version}
                    success="Copied"
                    error="Copy failed. Select the image tag above."
                  />
                </>
              ),
            },
          ]}
        />
        <Separator />
        <Button variant="secondary" onClick={close}>
          Close
        </Button>
      </div>
    </Dialog>
  );
}
function Resources({ production }: { production: boolean }) {
  return (
    <div className="resources">
      {[
        {
          title: "Compute",
          icon: <Cpu />,
          used: production ? 7 : 2,
          total: 16,
          unit: "vCPU",
        },
        {
          title: "Memory",
          icon: <Server />,
          used: production ? 18 : 6,
          total: 32,
          unit: "GB",
        },
        {
          title: "Storage",
          icon: <HardDrive />,
          used: production ? 42 : 16,
          total: 100,
          unit: "GB",
        },
      ].map((item) => (
        <Card key={item.title}>
          <div className="row">
            <h2>{item.title}</h2>
            {item.icon}
          </div>
          <Progress
            value={item.used}
            max={item.total}
            label={item.used + " of " + item.total + " " + item.unit}
          />
        </Card>
      ))}
    </div>
  );
}
function AppTable({
  rows,
  environment,
  releases,
}: {
  rows: readonly Application[];
  environment: string;
  releases: boolean;
}) {
  const [selected, setSelected] = useState<Application>();
  const columns = useMemo<DataColumn<Application>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Application",
        sortFn: "alphanumeric",
        filterFn: "includesString",
        cell: ({ row }) => {
          const app = row.original;
          return (
            <div className="service">
              <span>
                {app.type === "Worker" ? (
                  <Layers />
                ) : app.type === "Scheduled job" ? (
                  <Database />
                ) : (
                  <Server />
                )}
              </span>
              <div>
                {app.name}
                <small>{releases ? "v" + app.version : app.type}</small>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        sortFn: "alphanumeric",
        cell: ({ row }) => (
          <Badge tone={tones[row.original.status]}>{row.original.status}</Badge>
        ),
      },
      {
        accessorKey: "version",
        header: "Version",
        sortFn: "alphanumeric",
        cell: ({ row }) => <code>v{row.original.version}</code>,
      },
      releases
        ? {
            accessorKey: "commit",
            header: "Commit",
            enableSorting: false,
            cell: ({ row }) => <code>{row.original.commit}</code>,
          }
        : { accessorKey: "replicas", header: "Replicas", sortFn: "basic" },
      releases
        ? {
            id: "image",
            header: "Image",
            cell: ({ row }) => (
              <code>
                {row.original.name}:{row.original.version}
              </code>
            ),
          }
        : {
            accessorKey: "cpu",
            header: "CPU",
            sortFn: "basic",
            cell: ({ row }) => (
              <Progress
                label={row.original.cpu + "%"}
                value={row.original.cpu}
              />
            ),
          },
      {
        id: "details",
        header: () => <span className="sr-only">Details</span>,
        cell: ({ row }) => (
          <Button
            variant="ghost"
            aria-label={"Inspect " + row.original.name}
            onClick={(e) => {
              e.currentTarget.focus();
              setSelected(row.original);
            }}
          >
            <ChevronRight />
          </Button>
        ),
      },
    ],
    [releases],
  );
  const table = useDataTable<Application>({
    data: rows,
    columns,
    getRowId: (app) => app.name,
    initialState: {
      sorting: [{ id: "name", desc: false }],
      pagination: { pageIndex: 0, pageSize: 5 },
    },
  });
  const name = table.getColumn("name")!;
  const count = table.getRowCount();
  const pages = table.getPageCount();
  return (
    <>
      <Card className="directory">
        <div className="table-heading">
          <div className="search">
            <Search />
            <input
              className="py-control"
              type="search"
              aria-label="Search applications"
              placeholder="Search applications"
              value={String(name.getFilterValue() ?? "")}
              onChange={(event) => name.setFilterValue(event.target.value)}
            />
          </div>
          <span role="status">
            {count} of {rows.length}
          </span>
        </div>
        {count ? (
          <>
            <DataTable
              table={table}
              rowHeader="name"
              caption={
                (releases ? "Releases" : "Applications") + " in " + environment
              }
            />
            {pages > 1 && (
              <Pagination
                label="Results"
                page={table.state.pagination.pageIndex + 1}
                pages={pages}
                onChange={(page) => table.setPageIndex(page - 1)}
                previous="Previous"
                next="Next"
              />
            )}
          </>
        ) : (
          <DataState
            state="empty"
            title="No applications found"
            action={
              <Button
                variant="secondary"
                onClick={() => table.resetColumnFilters()}
              >
                Clear search
              </Button>
            }
          />
        )}
      </Card>
      {selected && (
        <Details
          app={selected}
          environment={environment}
          close={() => setSelected(undefined)}
        />
      )}
    </>
  );
}
export default function ConsoleDemo({ route }: { route: string }) {
  const [environment, setEnvironment] = useState("Production");
  const production = environment === "Production";
  const rows = production ? apps : staging;
  const active = nav.find((item) => item.href === route) ?? nav[0];
  const releases = active.href === "#console/releases";
  const resources = active.href === "#console/resources";
  return (
    <AppShell
      sidebar={
        <>
          <div className="workspace">
            <Avatar name="North Studio" />
            <div>
              North Studio<small>Demo workspace</small>
            </div>
          </div>
          <Select
            label="Environment"
            value={environment}
            onChange={(event) => setEnvironment(event.target.value)}
          >
            <option>Production</option>
            <option>Staging</option>
          </Select>
          <Separator />
          <Navigation label="Workspace" items={nav} current={active.href} />
        </>
      }
    >
      <Breadcrumbs
        label="Breadcrumb"
        items={[{ label: "Console", href: "#console" }]}
        current={environment}
      />
      <PageHeader
        title={active.label}
        description={
          resources
            ? "Capacity used by this environment."
            : releases
              ? "Current versions and source commits."
              : "Inspect services, workers and scheduled jobs."
        }
        actions={<Badge>Sample data</Badge>}
      />
      {resources ? (
        <>
          <Resources production={production} />
          <InlineNotice>Usage is simulated for this workspace.</InlineNotice>
        </>
      ) : (
        <>
          {!releases && (
            <div className="metrics">
              {[
                {
                  label: "Running",
                  icon: <Activity />,
                  value: rows.filter((r) => r.status === "Running").length,
                },
                {
                  label: "Updating",
                  icon: <GitBranch />,
                  value: rows.filter((r) => r.status === "Updating").length,
                },
                {
                  label: "Replicas",
                  icon: <Layers />,
                  value: rows.reduce((n, r) => n + r.replicas, 0),
                },
              ].map((item) => (
                <Card key={item.label}>
                  <div>
                    {item.label}
                    {item.icon}
                  </div>
                  <strong>{item.value}</strong>
                </Card>
              ))}
            </div>
          )}
          <AppTable
            key={environment + active.href}
            environment={environment}
            rows={rows}
            releases={releases}
          />
        </>
      )}
    </AppShell>
  );
}
