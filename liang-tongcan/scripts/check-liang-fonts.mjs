import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";

const root = new URL("../", import.meta.url);
const read = (relative) => readFileSync(new URL(relative, root), "utf8");
const album = "src/liang-tongcan/";
const styles = read(album + "album.css");
const generatedLabels = [...read("src/styles.css").matchAll(/\bcontent:\s*["']([^"']*)["']/g)]
  .map((match) => match[1]);
const copy = [
  readFileSync(resolve(process.argv[2]), "utf8"),
  read("src/reader-controls.js"),
  ...readdirSync(new URL(album, root)).filter((name) => name.endsWith(".js"))
    .map((name) => read(join(album, name))),
  ...generatedLabels,
].join("\n");

// The optional generator consumes the same text as the build check.
if (process.argv.includes("--text")) {
  process.stdout.write(copy);
  process.exit(0);
}

const chinese = [...new Set(copy.match(/[\p{Script=Han}\u3000-\u303f\uff00-\uffef]/gu))];
const faces = [...styles.matchAll(/@font-face\s*\{([^}]+)\}/g)].map((match) => match[1]);
for (const family of ["NodeSans", "NodeSerif"]) {
  const face = faces.find((entry) => entry.includes(`font-family: "${family}"`));
  const file = face?.match(/url\("\.\/fonts\/([^"]+)"\)/)?.[1];
  const checksum = face?.match(/sha256: ([\da-f]{64})/)?.[1];
  const ranges = [...(face ?? "").matchAll(/U\+([\dA-F]+)(?:-([\dA-F]+))?/g)]
    .map(([, start, end]) => [parseInt(start, 16), parseInt(end ?? start, 16)]);
  if (!file || !checksum || !ranges.length) throw new Error(`Missing ${family} subset metadata`);
  // The ranges come from the generated font's cmap and are bound to that file.
  const hash = createHash("sha256").update(readFileSync(new URL(album + "fonts/" + file, root))).digest("hex");
  if (hash !== checksum) throw new Error(`${file} has changed without updating glyph coverage`);
  const missing = chinese.filter((char) => {
    const codepoint = char.codePointAt(0);
    return !ranges.some(([start, end]) => start <= codepoint && codepoint <= end);
  });
  if (missing.length) throw new Error(`${family} 缺少字形：${missing.join(" ")}`);
}
console.log(`梁桐灿纪念册的两套字体均覆盖 ${chinese.length} 个中文字符及标点`);
