import { Button, TextField } from "@pyahu/react";
import { Card, Badge, Table } from "@pyahu/react/server";
import { Queue } from "./queue";
import { Calendar } from "@pyahu/react/calendar";
import { RichTextEditor } from "@pyahu/react/editor";

const services = ["Catalog", "Gateway", "Search", "Worker"];
const size = 2;

// Only the requested page is rendered. The URL owns the filter and cursor.
export default async function Directory({ searchParams }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const matches = services.filter((name) =>
    name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const count = Math.ceil(matches.length / size);
  const page = Math.max(
    1,
    Math.min(count, Number.parseInt(params.page, 10) || 1),
  );
  const link = (n) => "?" + new URLSearchParams({ q, page: String(n) });
  return (
    <main style={{ maxWidth: 760, margin: "auto" }}>
      <Card>
        <h1>Applications</h1>
        <form>
          <TextField name="q" label="Application name" defaultValue={q} />
          <Button type="submit">Search</Button>
        </form>
        {matches.length ? (
          <Table caption="Services">
            <thead>
              <tr>
                <th scope="col">Application</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {matches.slice((page - 1) * size, page * size).map((name) => (
                <tr key={name}>
                  <th scope="row">
                    <details>
                      <summary>{name}</summary>
                      <span>Production</span>
                    </details>
                  </th>
                  <td>
                    <Badge tone="positive">Running</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p role="status">No matches</p>
        )}
        <nav aria-label="Pagination">
          {page > 1 && <a href={link(page - 1)}>Previous</a>}
          {page < count && <a href={link(page + 1)}>Next</a>}
        </nav>
      </Card>
      <Queue />
      <Calendar mode="single" defaultMonth={new Date("2026-01-15T12:00:00Z")} />
      <RichTextEditor
        label="Notes"
        labels={{
          format: "Format",
          bold: "Bold",
          italic: "Italic",
          heading: "Heading",
          list: "List",
          undo: "Undo",
          redo: "Redo",
        }}
      />
    </main>
  );
}
