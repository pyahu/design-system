import {
  lazy,
  Suspense,
  StrictMode,
  useState,
  useEffect,
  useLayoutEffect,
} from "react";
import { createRoot } from "react-dom/client";
import { SlidersHorizontal, Sun, Moon } from "lucide-react";
import { Button } from "@pyahu/react";
import { Projects, examples } from "./projects";
import {
  Appearance,
  defaults,
  themeTokens,
  type Preferences,
} from "./appearance";
import "@pyahu/css/styles.css";
import "./lab.css";

const ConsoleDemo = lazy(() => import("./console"));
const Components = lazy(() => import("./catalog"));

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
  const [stored, savePrefs, prefError] = useLocal(
    "pyahu.lab.preferences.v1",
    defaults,
  );
  const prefs = { ...defaults, ...stored };
  const [draft, setDraft] = useState<Preferences>();
  const { theme, accent, radius, density, color, background } = draft ?? prefs;
  const [route, setRoute] = useState(location.hash);
  const componentView =
    route === "#components" || route.startsWith("#components/");
  const consoleView = route.startsWith("#console");
  useEffect(() => {
    const navigate = () => setRoute(location.hash);
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useLayoutEffect(() => {
    Object.assign(document.documentElement.dataset, {
      pyTheme: theme,
      pyAccent: accent,
      pyRadius: radius,
      pyDensity: density,
    });
    const root = document.documentElement;
    const tokens = themeTokens({
      theme,
      accent,
      radius,
      density,
      color,
      background,
    });
    for (const [name, value] of Object.entries(tokens))
      root.style.setProperty(name, value);
    return () => {
      for (const name of Object.keys(tokens)) root.style.removeProperty(name);
    };
  }, [theme, accent, radius, density, color, background]);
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
            <a
              aria-current={!consoleView && !componentView ? "page" : undefined}
              href="#projects"
            >
              Projects
            </a>
            <a aria-current={consoleView ? "page" : undefined} href="#console">
              Console
            </a>
            <a
              aria-current={componentView ? "page" : undefined}
              href="#components"
            >
              Components
            </a>
          </nav>
          <div className="tools">
            <Button
              variant="ghost"
              aria-label="Appearance"
              onClick={() => setDraft(prefs)}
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
      <main className={consoleView ? "container console-view" : "container"}>
        {(projectError || prefError) && (
          <p role="alert">
            Browser storage unavailable. Changes will be lost on reload.
          </p>
        )}
        <Suspense fallback={<p role="status">Loading…</p>}>
          {consoleView ? (
            <ConsoleDemo route={route} />
          ) : componentView ? (
            <Components route={route} />
          ) : (
            <Projects projects={projects} onChange={saveProjects} />
          )}
        </Suspense>
      </main>
      {draft && (
        <Appearance
          draft={draft}
          setDraft={setDraft}
          onApply={(next) => {
            savePrefs(next);
            setDraft(undefined);
          }}
          onDismiss={() => setDraft(undefined)}
        />
      )}
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
