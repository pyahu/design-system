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

const Portal = lazy(() => import("./portal"));
const Patterns = lazy(() => import("./patterns"));
const ConsoleDemo = lazy(() => import("./console"));
const Components = lazy(() => import("./catalog"));

import {
  PageFocus,
  ViewBoundary,
  validProjects,
  validPreferences,
  useLocal,
} from "./recovery";

function App() {
  const [projects, saveProjects, projectError] = useLocal(
    "pyahu.lab.projects.v1",
    examples,
    validProjects,
  );
  const [stored, savePrefs, prefError] = useLocal<Partial<Preferences>>(
    "pyahu.lab.preferences.v1",
    defaults,
    validPreferences,
  );
  const prefs = { ...defaults, ...stored };
  const [draft, setDraft] = useState<Preferences>();
  const { theme, accent, radius, density, color, background } = draft ?? prefs;
  const [route, setRoute] = useState(location.hash);
  const componentView =
    route === "#components" || route.startsWith("#components/");
  const portalView = route === "#portal" || route.startsWith("#portal/");
  const patternView = route === "#patterns";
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
      <button
        className="skip"
        onClick={() => document.getElementById("main")?.focus()}
      >
        Skip to content
      </button>
      <header>
        <div className="container">
          <a
            className="logo"
            href="/"
            aria-label="Pyahu UI Lab · Design System home"
          >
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
              aria-current={
                !portalView && !patternView && !consoleView && !componentView
                  ? "page"
                  : undefined
              }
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
            <a href="#patterns" aria-current={patternView ? "page" : undefined}>
              Patterns
            </a>
            <a href="#portal" aria-current={portalView ? "page" : undefined}>
              Portal
            </a>
          </nav>
          <div className="tools">
            <Button
              variant="ghost"
              aria-label="Appearance"
              onClick={(e) => {
                e.currentTarget.focus();
                setDraft(prefs);
              }}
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
      <main
        id="main"
        tabIndex={-1}
        className={
          portalView
            ? "container portal-view"
            : consoleView
              ? "container console-view"
              : "container"
        }
      >
        {(projectError || prefError) && (
          <p role="alert">
            Saved data is unreadable or storage is unavailable. Changes stay in
            this tab.
            {projectError && (
              <Button onClick={() => saveProjects(projects, true)}>
                Replace saved projects with this list
              </Button>
            )}
            {prefError && (
              <Button onClick={() => savePrefs(prefs, true)}>
                Replace saved preferences
              </Button>
            )}
          </p>
        )}
        <ViewBoundary route={route}>
          <Suspense fallback={<p role="status">Loading…</p>}>
            {portalView ? (
              <Portal route={route} />
            ) : patternView ? (
              <Patterns />
            ) : consoleView ? (
              <ConsoleDemo route={route} />
            ) : componentView ? (
              <Components route={route} />
            ) : (
              <Projects projects={projects} onChange={saveProjects} />
            )}
            <PageFocus route={route} />
          </Suspense>
        </ViewBoundary>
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
