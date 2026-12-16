import { AppShell, Breadcrumbs } from "@pyahu/react/server";
import { AppSwitcher, Sidebar } from "@pyahu/react/portal";

export default function Portal() {
  const links = {
    items: [
      { label: "Home", href: "/portal" },
      { label: "Directory", href: "/" },
    ],
    current: "/portal",
  };
  return (
    <main>
      <AppShell
        sidebar={<Sidebar {...links} label="Workspace" toggleLabel="Menu" />}
        toolbar={
          <AppSwitcher {...links} label="Applications" trigger="Applications" />
        }
      >
        <Breadcrumbs label="Page path" items={[]} current="Home" />
        <h1>Home</h1>
      </AppShell>
    </main>
  );
}
