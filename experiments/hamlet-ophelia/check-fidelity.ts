/**
 * Fidelity check: the edges of the encoded canon must equal, exactly, the edges
 * declared in predictions.md section 5b. An edge on either side only is an
 * encoding error (class E).
 *
 *   npx tsx experiments/hamlet-ophelia/check-fidelity.ts
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hamletCanon } from "./canon";

const here = dirname(fileURLToPath(import.meta.url));
const md = readFileSync(join(here, "predictions.md"), "utf8").replace(/\r\n/g, "\n");
const sec = md.slice(md.indexOf("## 5b."), md.indexOf("## 6. Predictions"));

const doc = new Set<string>();
// REQUIRES rows: | E27 ← E17, E38 | `killing` | ...   (group "0" or `name`)
for (const line of sec.split("\n")) {
  const m = /^\|\s*(E\d+[a-z]*)\s*←\s*([^|]+?)\s*\|\s*`?([A-Za-z0-9]+)`?\s*\|/.exec(line);
  if (!m) continue;
  const [, to, srcs, group] = m;
  for (const s of srcs!.split(",").map((x) => x.trim())) doc.add(`REQUIRES ${s}->${to} g=${group}`);
}
const pairs = (label: string, startMarker: string, endMarker: string, kind: string): void => {
  const a = sec.indexOf(startMarker);
  const b = endMarker ? sec.indexOf(endMarker, a + 1) : sec.length;
  if (a < 0) throw new Error(`marker not found: ${startMarker}`);
  const block = sec.slice(a, b < 0 ? sec.length : b);
  for (const m of block.matchAll(/(E\d+[a-z]*)→(E\d+[a-z]*)/g)) doc.add(`${kind} ${m[1]}->${m[2]} g=-`);
  void label;
};
pairs("motivates", "**`MOTIVATES`", "**`ENABLES`", "MOTIVATES");
pairs("enables", "**`ENABLES`", "**`PRECEDES`", "ENABLES");
pairs("precedes", "**`PRECEDES`", "`graph-consequences.ts`", "PRECEDES");

const enc = new Set<string>();
for (const e of hamletCanon({ variant: "S" }).edges) {
  const from = e.from.replace("ev/", "");
  const to = e.to.replace("ev/", "");
  enc.add(`${e.kind} ${from}->${to} g=${e.kind === "REQUIRES" ? (e.group ?? "0") : "-"}`);
}

const onlyDoc = [...doc].filter((x) => !enc.has(x));
const onlyEnc = [...enc].filter((x) => !doc.has(x));
console.log(`edges in document 5b: ${doc.size}; edges in encoded canon (variant S): ${enc.size}`);
for (const x of onlyDoc) console.log(`ONLY IN DOCUMENT: ${x}`);
for (const x of onlyEnc) console.log(`ONLY IN CANON:    ${x}`);
if (onlyDoc.length || onlyEnc.length) {
  console.log("FAIL: encoding is not faithful to 5b");
  process.exit(1);
}
console.log("OK: encoded edges equal the edges declared in 5b");
