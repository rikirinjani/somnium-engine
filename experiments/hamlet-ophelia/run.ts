/**
 * Runs P00-P17 of predictions.md on the ENCODED canon (canon.ts) and compares each
 * result with the Engine-S expectation. Output is the raw record; the analysis
 * (Reader column, E/L/Q classification) is written separately in report.md.
 *
 *   npx tsx experiments/hamlet-ophelia/run.ts
 *
 * The expected sets below are typed by hand from predictions.md section 6, NOT
 * imported from graph-consequences.ts, so a typo in the document would also show.
 */
import { derive } from "../../src/derive/world-state";
import type { WorldState } from "../../src/derive/world-state";
import { negateEvent } from "../../src/timeline/types";
import type { RewindPoint } from "../../src/timeline/types";
import { validateRewindPoint } from "../../src/timeline/rewind-point";
import { computeRewindHash } from "../../src/canon/hash";
import { inspectCanon } from "../../src/canon/canon";
import { statusOf } from "../../src/query/status";
import { subjectFact } from "../../src/query/query";
import { forceEvent } from "../../src/timeline/types";
import { hamletCanon } from "./canon";
import { EVENTS, type Variant } from "./graph-consequences";

interface Expect { excluded: string[]; unsupported: string[] }
interface Case { id: string; negate: string[]; variant: Variant; expect: Expect }

const U = (s: string): string[] => (s ? s.split(" ") : []);
const CASES: Case[] = [
  { id: "P01", negate: ["N1"], variant: "S", expect: { excluded: ["N1"], unsupported: [] } },
  { id: "P02", negate: ["N2"], variant: "S", expect: { excluded: ["N2"], unsupported: [] } },
  { id: "P03", negate: ["E28"], variant: "S", expect: { excluded: ["E28"], unsupported: ["E30"] } },
  { id: "P04", negate: ["E23a"], variant: "S", expect: { excluded: ["E23a"], unsupported: ["E31", "E34"] } },
  { id: "P05", negate: ["E23b"], variant: "S", expect: { excluded: ["E23b"], unsupported: ["E30"] } },
  { id: "P06", negate: ["E23a", "E23b"], variant: "S", expect: { excluded: ["E23a", "E23b"], unsupported: ["E30", "E31", "E33", "E34"] } },
  { id: "P07", negate: ["E16"], variant: "S", expect: { excluded: ["E16"], unsupported: ["E17"] } },
  { id: "P08", negate: ["E17"], variant: "S", expect: { excluded: ["E17"], unsupported: [] } },
  { id: "P08-L", negate: ["E17"], variant: "L", expect: { excluded: ["E17"], unsupported: U("E18 E19 E20 E21 E22 E23a E23b E23c E24 E24r E25 E26 E27 E28 E29 E30 E31 E32a E32b E33 E34 E36 E37 E38 E39") } },
  { id: "P09", negate: ["E10"], variant: "S", expect: { excluded: ["E10"], unsupported: ["E11", "E12"] } },
  { id: "P09-L", negate: ["E10"], variant: "L", expect: { excluded: ["E10"], unsupported: U("E11 E12 E13 E15 E18 E19 E20 E26 E27 E28 E29 E30 E31 E32a E32b E33 E34 E36 E37 E38 E39") } },
  { id: "P10", negate: ["E08"], variant: "S", expect: { excluded: ["E08"], unsupported: [] } },
  { id: "P11", negate: ["E20"], variant: "S", expect: { excluded: ["E20"], unsupported: U("E26 E27 E28 E29 E30 E31 E32a E32b E33 E34 E36 E38 E39") } },
  { id: "P11-noSSR", negate: ["E20"], variant: "S-noSSR", expect: { excluded: ["E20"], unsupported: ["E36"] } },
];

const st = (ws: WorldState, e: string): string => ws.statuses[`ev/${e}`] ?? "(absent)";
const same = (a: string[], b: string[]): boolean => [...a].sort().join() === [...b].sort().join();
let misses = 0;
const say = (s: string): void => console.log(s);

function run(c: Case, rp?: RewindPoint): { ok: boolean; line: string } {
  const canon = hamletCanon({ variant: c.variant });
  const base = derive(canon, [], rp);
  const ws = derive(canon, c.negate.map((n) => negateEvent(`ev/${n}`)), rp);
  const changed = EVENTS.filter((e) => st(ws, e) !== st(base, e));
  const excluded = changed.filter((e) => st(ws, e) === "EXCLUDED");
  const unsupported = changed.filter((e) => st(ws, e) === "UNSUPPORTED");
  const other = changed.filter((e) => !["EXCLUDED", "UNSUPPORTED"].includes(st(ws, e)));
  const ok = same(excluded, c.expect.excluded) && same(unsupported, c.expect.unsupported) && other.length === 0;
  const extra = ws.contradictions.length + ws.constraintViolations.length + ws.temporalViolations.length;
  return {
    ok: ok && extra === 0,
    line: `${c.id} negate ${c.negate.join("+")} [${c.variant}]: EXCLUDED=[${excluded.join(" ")}] UNSUPPORTED=[${unsupported.join(" ")}]` +
      `${other.length ? ` OTHER=[${other.map((e) => e + "=" + st(ws, e)).join(" ")}]` : ""} unchanged=${EVENTS.length - changed.length}/${EVENTS.length}` +
      ` records=${extra} -> ${ok && extra === 0 ? "MATCH" : "MISS"}`,
  };
}

// ---- validation of every canon variant ---------------------------------
say("## validation");
for (const [name, opts] of [["base", {}], ["L", { variant: "L" as Variant }], ["works", { works: true }], ["crown", { crown: true }], ["sameCell", { sameCell: true }]] as const) {
  const r = inspectCanon(hamletCanon(opts));
  say(`${name}: errors=${r.errors.length} notices=${r.notices.length}${r.errors.length ? " " + JSON.stringify(r.errors.slice(0, 3)) : ""}${r.notices.length ? " notices:" + JSON.stringify(r.notices.slice(0, 2)) : ""}`);
}

// ---- P00 -----------------------------------------------------------------
say("\n## P00 baseline");
const b = derive(hamletCanon(), []);
const notEst = EVENTS.filter((e) => st(b, e) !== "ESTABLISHED");
const p00 = notEst.length === 0 && b.contradictions.length === 0 && b.constraintViolations.length === 0 && b.temporalViolations.length === 0;
say(`events=${EVENTS.length} notEstablished=[${notEst.join(" ")}] contradictions=${b.contradictions.length} constraintViolations=${b.constraintViolations.length} temporalViolations=${b.temporalViolations.length} -> ${p00 ? "MATCH" : "MISS"}`);
if (!p00) misses++;

// ---- P01-P11 -------------------------------------------------------------
say("\n## P01-P11 (no rewind point)");
for (const c of CASES) { const r = run(c); say(r.line); if (!r.ok) misses++; }

// Rewind-point sensitivity: does anchoring at E01 change any result?
say("\n## rewind-point sensitivity (anchor E01, cut [ev/E01])");
const canonS = hamletCanon();
const rp: RewindPoint = { id: "RP-HAMLET-001", canonId: canonS.canonId, anchorEvent: "ev/E01", cut: ["ev/E01"],
  derivedHash: computeRewindHash(canonS.canonId, "ev/E01", ["ev/E01"], canonS.hash), label: "Before the play", tags: [], created: "2026-12-12" };
say(`rewind point valid: ${JSON.stringify(validateRewindPoint(rp, canonS))}`);
for (const c of CASES.filter((x) => ["P03", "P08", "P11"].includes(x.id))) { const r = run(c, rp); say(r.line); if (!r.ok) misses++; }

// ---- P12 order -----------------------------------------------------------
say("\n## P12 order (engine has no order query; probing via rewind-point cut closure)");
const five = ["E19", "E20", "E24", "E24r", "E36"];
const ordered: string[] = [];
for (let i = 0; i < five.length; i++) for (let j = i + 1; j < five.length; j++) {
  for (const [x, y] of [[five[i]!, five[j]!], [five[j]!, five[i]!]] as const) {
    // cut containing y but not x is invalid iff x PRECEDES y directly
    const probe: RewindPoint = { id: "RP-PROBE", canonId: canonS.canonId, anchorEvent: `ev/${y}`, cut: [`ev/${y}`],
      derivedHash: computeRewindHash(canonS.canonId, `ev/${y}`, [`ev/${y}`], canonS.hash), label: "probe", tags: [], created: "2026-12-12" };
    const v = validateRewindPoint(probe, canonS);
    if (!v.ok && v.errors.some((e) => e.includes(`"ev/${x}" PRECEDES "ev/${y}"`))) ordered.push(`${x}<${y}`);
  }
}
const p12 = same(ordered, ["E19<E20", "E24<E24r"]);
say(`ordered pairs found via direct PRECEDES probe: [${ordered.join(" ")}]; expected [E19<E20 E24<E24r] -> ${p12 ? "MATCH" : "MISS"}`);
say("note: this facility reports only DIRECT precedence violations; it cannot say 'unordered', and it is not a query API.");
if (!p12) misses++;

// ---- P13 -----------------------------------------------------------------
say("\n## P13 unspecified id and Works");
const w = derive(hamletCanon({ works: true }), []);
const idst = statusOf(w, "ev/ophelia-deliberate-act");
const idRaw = w.statuses["ev/ophelia-deliberate-act"] ?? "(absent from the raw map)";
const j = w.judgments["ev/ophelia-deliberate-act"];
const p13 = w.workStatuses["work/queen-account"] === "PRESERVED" && w.workStatuses["work/clown-account"] === "UNKNOWN" && idst === "UNKNOWN" && st(w, "E24") === "ESTABLISHED";
say(`works=${JSON.stringify(w.workStatuses)} unspecifiedId.statusOf=${idst} rawMap=${idRaw} judgment=${JSON.stringify(j)} E24=${st(w, "E24")} -> ${p13 ? "MATCH" : "MISS"}`);
if (!p13) misses++;

// ---- P14 -----------------------------------------------------------------
say("\n## P14 successive kings, fact level (prediction: baseline reports BOTH)");
const k = derive(hamletCanon({ crown: true }), []);
say(`contradictions=${k.contradictions.length} ${JSON.stringify(k.contradictions.slice(0, 2))}`);
say(`crown fact judgments: ${JSON.stringify({ old: k.judgments["fact/crown-oldhamlet"], claudius: k.judgments["fact/crown-claudius"] })}`);
say(`effective facts holds_crown: ${JSON.stringify(k.facts.filter((f) => f.predicate === "holds_crown"))}`);
say(`-> ${k.contradictions.length > 0 ? "BOTH reported (prediction holds)" : "baseline CLEAN (prediction falsified)"}`);
say("exploratory, NOT pre-registered (P14x): can EXCLUDES between facts fire at all?");
const kc = hamletCanon({ crown: true });
const x1 = derive(kc, [negateEvent("ev/E01"), forceEvent("ev/E03")]);
say(`P14x-1 E01 negated + E03 forced (overlap constructed): contradictions=${x1.contradictions.length} truths=${JSON.stringify([x1.judgments["fact/crown-oldhamlet"]?.truth, x1.judgments["fact/crown-claudius"]?.truth])}`);
const x2 = derive(kc, [negateEvent("ev/E33")]);
say(`P14x-2 E33 negated (Claudius survives): contradictions=${x2.contradictions.length} effective holds_crown=${JSON.stringify(x2.facts.filter((f) => f.predicate === "holds_crown").map((f) => f.id))}`);

// ---- P17 -----------------------------------------------------------------
say("\n## P17 disagreement between sources");
const sp = derive(hamletCanon(), []);
say(`speaker-indexed claims: contradictions=${sp.contradictions.length} (predicted 0)`);
const sc = hamletCanon({ sameCell: true });
const sci = inspectCanon(sc);
say(`same-cell canon: inspect errors=${JSON.stringify(sci.errors)} notices=${JSON.stringify(sci.notices.slice(0, 2))}`);
try {
  const scd = derive(sc, []);
  say(`same-cell derive: contradictions=${scd.contradictions.length} ${JSON.stringify(scd.contradictions.slice(0, 2))}`);
  say(`same-cell effective facts: ${JSON.stringify(scd.facts.filter((f) => f.predicate === "mental_state").map((f) => `${f.id}=${String(f.object)}`))}`);
  say(`same-cell subjectFact() returns: ${JSON.stringify(subjectFact(scd, "char/hamlet", "mental_state")?.object)} (no signal of the other fact)`);
} catch (e) { say(`same-cell derive threw: ${(e as Error).message}`); }

say("\n## P15, P16: not run. Not expressible by inspection: the intervention vocabulary is the closed set in src/timeline/types.ts and a Fact has no holder (src/canon/types.ts).");
say(`\nSUMMARY: exact-set misses among P00-P13 checks = ${misses}`);
process.exit(misses === 0 ? 0 : 1);
