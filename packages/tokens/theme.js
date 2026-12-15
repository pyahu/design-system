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
function foreground(rgb, dark) {
  for (let step = 0; step <= 100; step++) {
    const candidate = rgb.map((c) =>
      Math.round(c + (((dark ? 255 : 0) - c) * step) / 100),
    );
    const y = luminance(candidate);
    if (dark ? y >= 0.4 : y <= 0.105) return hex(candidate);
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
      foreground(rgb, false) +
      ", " +
      foreground(rgb, true) +
      ")",
  };
}
