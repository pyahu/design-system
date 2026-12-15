function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function hex(rgb) {
  return "#" + rgb.map((c) => c.toString(16).padStart(2, "0")).join("");
}

// Preserve the source color for fills. Tint or shade the foreground separately
// to leave contrast headroom on selected rows, panels and page backgrounds.
function foreground(rgb, dark, threshold) {
  for (let step = 0; step <= 100; step++) {
    const candidate = rgb.map((c) =>
      Math.round(c + (((dark ? 255 : 0) - c) * step) / 100),
    );
    const y = luminance(candidate);
    if (dark ? y >= threshold : y <= threshold) return hex(candidate);
  }
  return dark ? "#ffffff" : "#000000";
}

export function createAccent(color) {
  if (typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color))
    throw new TypeError("Expected a six-digit hex color such as #1754ee.");
  const rgb = color
    .slice(1)
    .match(/../g)
    .map((pair) => Number.parseInt(pair, 16));
  const y = luminance(rgb);
  return {
    "--py-action": hex(rgb),
    "--py-on-action":
      (y + 0.05) / 0.05 >= 1.05 / (y + 0.05) ? "#000000" : "#ffffff",
    "--py-highlight":
      "light-dark(" +
      foreground(rgb, false, 0.105) +
      ", " +
      foreground(rgb, true, 0.32) +
      ")",
    // Non-text indicators need less lightening than text on dark surfaces.
    "--py-indicator":
      "light-dark(" +
      foreground(rgb, false, 0.16) +
      ", " +
      foreground(rgb, true, 0.189) +
      ")",
  };
}

// Keep neutral surfaces independent of Pyahu's navy palette. Use a single
// set of properties for both modes so a nested theme can still switch modes.
export function createTheme(color, background = "gradient") {
  if (background !== "gradient" && background !== "neutral")
    throw new TypeError("Expected gradient or neutral.");
  const tinted = background === "gradient";
  return {
    ...createAccent(color),
    "--py-page": tinted
      ? "light-dark(color-mix(in srgb, var(--py-action) 2%, white), color-mix(in srgb, var(--py-action) 3%, #070707))"
      : "light-dark(#ffffff, #000000)",
    "--py-page-image": tinted ? "var(--py-gradient)" : "none",
    "--py-panel": tinted
      ? "light-dark(white, color-mix(in srgb, var(--py-action) 4%, #121212))"
      : "light-dark(#ffffff, #121212)",
    "--py-text": "light-dark(#121212, #fafafa)",
    "--py-muted": "light-dark(#525252, #b0b0b0)",
    "--py-line": "light-dark(#e0e0e0, #303030)",
    "--py-outline": "light-dark(#828282, #737373)",
  };
}
