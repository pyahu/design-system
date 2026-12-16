import "@pyahu/css/styles.css";
import "./site.css";
const mode = document.querySelector<HTMLButtonElement>("#mode")!;
const logo = document.querySelector<HTMLImageElement>(".logo img")!;
function apply(light: boolean) {
  document.documentElement.dataset.pyTheme = light ? "light" : "dark";
  mode.setAttribute(
    "aria-label",
    "Switch to " + (light ? "dark" : "light") + " theme",
  );
  mode.textContent = light ? "☾" : "☼";
  mode.hidden = false;
  logo.src = light ? "/logo-dark.svg" : "/logo.svg";
}
let light = matchMedia("(prefers-color-scheme: light)").matches;
try {
  const saved = localStorage.getItem("pyahu.design.theme");
  if (saved) light = saved === "light";
} catch {
  /* use the browser preference */
}
apply(light);
mode.onclick = () => {
  light = !light;
  apply(light);
  try {
    localStorage.setItem("pyahu.design.theme", light ? "light" : "dark");
  } catch {
    /* keep this tab usable */
  }
};
