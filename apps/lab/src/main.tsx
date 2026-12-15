import { StrictMode, useState, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { SlidersHorizontal, Sun, Moon } from "lucide-react";
import { Button, Dialog, Select } from "@pyahu/react";
import { Projects, examples } from "./projects";
import { Components } from "./components";
import "@pyahu/css/styles.css";
import "./lab.css";

type Preferences = {
  theme: "light" | "dark";
  accent: "blue" | "teal";
  radius: "rounded" | "square";
};
const defaults: Preferences = {
  theme: "dark",
  accent: "blue",
  radius: "rounded",
};

function useLocal<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "null") ?? initial;
    } catch {
      return initial;
    }
  });
  const [failed, setFailed] = useState(false);
  function save(next: T) {
    setValue(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return [value, save, failed] as const;
}

function App() {
  const [projects, saveProjects, projectError] = useLocal(
    "pyahu.lab.projects.v1",
    examples,
  );
  const [prefs, savePrefs, prefError] = useLocal(
    "pyahu.lab.preferences.v1",
    defaults,
  );
  const [appearance, setAppearance] = useState(false);
  const [catalog, setCatalog] = useState(location.hash === "#components");
  useEffect(() => {
    const navigate = () => setCatalog(location.hash === "#components");
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useLayoutEffect(() => {
    const { theme, accent, radius } = prefs;
    Object.assign(document.documentElement.dataset, {
      pyTheme: theme,
      pyAccent: accent,
      pyRadius: radius,
    });
  }, [prefs]);
  const dark = prefs.theme === "dark";
  const nextTheme = dark ? "light" : "dark";
  return (
    <>
      <header>
        <div className="container">
          <a className="logo" href="#projects">
            <img
              alt="Pyahu"
              width="100"
              height="31"
              src={dark ? "/logo.svg" : "/logo-dark.svg"}
            />
            <span>UI Lab</span>
          </a>
          <nav aria-label="Main">
            <a aria-current={!catalog ? "page" : undefined} href="#projects">
              Projects
            </a>
            <a aria-current={catalog ? "page" : undefined} href="#components">
              Components
            </a>
          </nav>
          <div className="tools">
            <Button
              variant="ghost"
              aria-label="Appearance"
              onClick={() => setAppearance(true)}
            >
              <SlidersHorizontal />
              <span>Appearance</span>
            </Button>
            <Button
              variant="ghost"
              aria-label={"Switch to " + nextTheme + " theme"}
              onClick={() => savePrefs({ ...prefs, theme: nextTheme })}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
          </div>
        </div>
      </header>
      <main className="container">
        {(projectError || prefError) && (
          <p role="alert">
            Browser storage unavailable. Changes will be lost on reload.
          </p>
        )}
        {catalog ? (
          <Components />
        ) : (
          <Projects projects={projects} onChange={saveProjects} />
        )}
      </main>
      {appearance && (
        <Dialog title="Appearance" onDismiss={() => setAppearance(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              savePrefs({
                ...prefs,
                accent: data.get("accent") as Preferences["accent"],
                radius: data.get("radius") as Preferences["radius"],
              });
              setAppearance(false);
            }}
          >
            <Select
              name="accent"
              label="Accent color"
              defaultValue={prefs.accent}
            >
              <option value="blue">Pyahu blue</option>
              <option value="teal">Teal</option>
            </Select>
            <Select
              name="radius"
              label="Control corners"
              defaultValue={prefs.radius}
            >
              <option value="rounded">Rounded</option>
              <option value="square">Square</option>
            </Select>
            <div className="actions">
              <Button variant="ghost" onClick={() => setAppearance(false)}>
                Cancel
              </Button>
              <Button type="submit">Apply</Button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
