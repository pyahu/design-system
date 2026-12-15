import { expect, test } from "@playwright/test";
import { createAccent } from "@pyahu/tokens/theme";

function luminance(color: string) {
  const linear = [1, 3, 5]
    .map((i) => Number.parseInt(color.slice(i, i + 2), 16) / 255)
    .map((x) =>
      x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4),
    );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
test("brand fill, button text and both highlight colors remain legible across the RGB cube", () => {
  for (let r = 0; r <= 255; r += 17)
    for (let g = 0; g <= 255; g += 17)
      for (let b = 0; b <= 255; b += 17) {
        const source =
          "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
        const tokens = createAccent(source);
        const [light, dark] = tokens["--py-highlight"].match(/#[a-f0-9]{6}/g)!;
        const [lightBar, darkBar] =
          tokens["--py-indicator"].match(/#[a-f0-9]{6}/g)!;
        if (
          contrast(lightBar, "#e0e0e0") < 3 ||
          contrast(darkBar, "#303030") < 3
        )
          throw Error(source + " failed progress contrast");
        const ratios = [
          contrast(source, tokens["--py-on-action"]),
          contrast(light, "#f5f7fa"),
          contrast(dark, "#0a1321"),
        ];
        if (tokens["--py-action"] !== source || Math.min(...ratios) < 4.5)
          throw Error(source + " failed contrast checks");
      }
});
test("invalid brand strings cannot enter the generated CSS", () => {
  for (const bad of ["#1234", "red", " #abcdef", "#AABBCC;", "url(test)"])
    expect(() => createAccent(bad)).toThrow(TypeError);
});
