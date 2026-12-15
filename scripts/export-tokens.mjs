import postcss from "postcss";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const directory = "packages/tokens/dist";
const css = postcss.parse(readFileSync("packages/tokens/brand.css", "utf8"));
const tokens = {};
css.walkDecls(({ prop, value }) => {
  const key = prop.slice("--py-".length);
  if (/^#[a-f0-9]{6}$/i.test(value)) {
    tokens[key] = {
      $type: "color",
      $value: {
        colorSpace: "srgb",
        components: value
          .slice(1)
          .match(/../g)
          .map((c) => parseInt(c, 16) / 255),
        hex: value,
      },
    };
  } else if (/^[0-9]+(px|ms)$/.test(value)) {
    const unit = value.slice(-2);
    tokens[key] = {
      $type: unit === "ms" ? "duration" : "dimension",
      $value: { value: parseInt(value, 10), unit },
    };
  } else {
    assert(["sans", "mono"].includes(key), "Unknown primitive " + key);
    tokens[key] = {
      $type: "fontFamily",
      $value: value.split(",").map((s) => s.trim().replaceAll('"', "")),
    };
  }
});
assert(tokens.blue && tokens.duration && tokens.sans && tokens["space-1"]);
mkdirSync(directory, { recursive: true });
writeFileSync(
  directory + "/pyahu.tokens.json",
  JSON.stringify(tokens, null, 2) + "\n",
);
