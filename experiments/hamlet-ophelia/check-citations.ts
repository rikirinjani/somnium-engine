/**
 * Citation check for experiments/hamlet-ophelia/predictions.md.
 *
 * Every anchor in the predictions tables must occur inside the scene the table
 * names, in the retrieved Project Gutenberg text. The play text is NOT stored in
 * this repo; it is fetched (or read from --text <file>) and only hashed.
 *
 *   npx tsx experiments/hamlet-ophelia/check-citations.ts
 *   npx tsx experiments/hamlet-ophelia/check-citations.ts --text path/to/pg1524.txt
 *
 * Exit code 1 if any anchor is missing from its scene, if a scene is missing, or
 * if the file's "most recently updated" date differs from the one the document
 * records (the text has changed since the predictions were written).
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const URL_TEXT = "https://www.gutenberg.org/cache/epub/1524/pg1524.txt";
const RECORDED_UPDATED = "September 19, 2025"; // as printed in the file header

const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 };

const collapse = (s: string): string => s.replace(/\s+/g, " ").trim();

interface Scene {
  key: string; // e.g. "III.4"
  text: string;
}

function parseScenes(body: string): Scene[] {
  const lines = body.split("\n");
  const scenes: Scene[] = [];
  let act = "";
  let current: { key: string; lines: string[] } | null = null;
  for (const line of lines) {
    const actMatch = /^ACT ([IVX]+)$/.exec(line);
    if (actMatch) {
      act = actMatch[1]!;
      continue;
    }
    // Later scenes are indented, so allow leading whitespace. Upper-case SCENE
    // only: the contents list at the top uses "Scene".
    const sceneMatch = /^\s*SCENE ([IVX]+)\./.exec(line);
    if (sceneMatch) {
      if (current) scenes.push({ key: current.key, text: current.lines.join("\n") });
      const n = ROMAN[sceneMatch[1]!];
      if (n === undefined) throw new Error(`unknown scene numeral ${sceneMatch[1]}`);
      current = { key: `${act}.${n}`, lines: [line] };
      continue;
    }
    if (current) current.lines.push(line);
  }
  if (current) scenes.push({ key: current.key, text: current.lines.join("\n") });
  return scenes;
}

async function loadText(): Promise<string> {
  const i = process.argv.indexOf("--text");
  if (i >= 0) {
    const p = process.argv[i + 1];
    if (!p) throw new Error("--text needs a path");
    return readFileSync(p, "utf8");
  }
  const res = await fetch(URL_TEXT);
  if (!res.ok) throw new Error(`fetch ${URL_TEXT} -> ${res.status}`);
  return await res.text();
}

interface Row {
  id: string;
  scene: string;
  anchor: string;
}

function parseRows(md: string): Row[] {
  const rows: Row[] = [];
  for (const line of md.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    const [id, scene, anchor] = cells;
    if (!id || !scene || !anchor) continue;
    if (!/^(E\d+[a-z]*|N\d+|T-[A-Za-z0-9-]+)$/.test(id)) continue;
    if (!/^[IV]+\.\d+$/.test(scene)) continue;
    rows.push({ id, scene, anchor });
  }
  return rows;
}

async function main(): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url));
  const md = readFileSync(join(here, "predictions.md"), "utf8").replace(/\r\n/g, "\n");
  const raw = (await loadText()).replace(/\r\n/g, "\n");

  const updated = /Most recently updated:\s*(.+)/.exec(raw)?.[1]?.trim() ?? "(not found)";
  const start = raw.search(/^ACT I$/m);
  const end = raw.indexOf("*** END OF THE PROJECT GUTENBERG");
  if (start < 0 || end < 0) throw new Error("could not find the play body");
  const body = raw
    .slice(start, end)
    .split("\n")
    .map((l) => l.replace(/\s+$/, ""))
    .join("\n");
  const hash = createHash("sha256").update(body).digest("hex");

  const scenes = parseScenes(body);
  const byKey = new Map(scenes.map((s) => [s.key, collapse(s.text)]));
  const rows = parseRows(md);

  console.log(`ebook:            #1524`);
  console.log(`most recently updated (file header): ${updated}`);
  console.log(`play body sha256: ${hash}`);
  console.log(`scenes parsed:    ${scenes.length} (${scenes.map((s) => s.key).join(" ")})`);
  console.log(`rows to check:    ${rows.length}`);

  let failures = 0;
  if (updated !== RECORDED_UPDATED) {
    failures++;
    console.log(`FAIL date: document records "${RECORDED_UPDATED}", file says "${updated}"`);
  }
  if (scenes.length !== 20) {
    failures++;
    console.log(`FAIL scenes: expected 20 (5+2+4+7+2), parsed ${scenes.length}`);
  }
  for (const r of rows) {
    const text = byKey.get(r.scene);
    if (text === undefined) {
      failures++;
      console.log(`FAIL ${r.id}: scene ${r.scene} not found`);
      continue;
    }
    const a = collapse(r.anchor);
    if (!text.includes(a)) {
      failures++;
      const elsewhere = [...byKey.entries()].filter(([, t]) => t.includes(a)).map(([k]) => k);
      console.log(
        `FAIL ${r.id}: "${a}" not in ${r.scene}` +
          (elsewhere.length ? ` (found in ${elsewhere.join(", ")})` : " (found nowhere)"),
      );
    }
  }
  if (failures === 0) console.log(`OK: all ${rows.length} anchors lie inside their stated scenes`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
