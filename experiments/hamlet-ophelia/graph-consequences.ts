/**
 * The REQUIRES graph that experiments/hamlet-ophelia/predictions.md section 5b
 * declares, evaluated by the real `derive`, to produce the exhaustive Engine-S
 * change sets of section 6.
 *
 * This is NOT the Hamlet canon: no facts, Works, constraints or rewind points.
 * It is the declared graph only, so the predictions are consequences of the
 * rubric rather than hand-derived guesses. The later run on the encoded canon
 * therefore tests (a) encoding fidelity to this graph and (b) the interaction
 * with facts, Works and constraints. What this does NOT show is that the graph
 * matches the play; that comparison is the Reader column.
 *
 *   npx tsx experiments/hamlet-ophelia/graph-consequences.ts
 */
import type { Canon, CausalEdge, EdgeKind, Entity } from "../../src/canon/types";
import { hashCanon } from "../../src/canon/hash";
import { derive } from "../../src/derive/world-state";
import { negateEvent } from "../../src/timeline/types";
import { pathToFileURL } from "node:url";

export const EVENTS = [
  "E01", "E02", "E03", "E04", "E05", "E06", "E07", "E08", "E09", "E10", "E11", "E12", "E13", "E14",
  "E15", "E16", "E17", "E18", "E19", "E20", "E21", "E22", "E23a", "E23b", "E23c", "E24", "E24r",
  "E25", "E26", "E27", "E28", "E29", "E30", "E31", "E32a", "E32b", "E33", "E34", "E35", "E36",
  "E37", "E38", "E39", "N1", "N2",
];

export interface Req {
  to: string;
  from: string[]; // conjuncts of one group
  group: string;
}
/** Variant S: REQUIRES edges earned by the rubric (predictions.md section 3). */
export const REQ_S: Req[] = [
  { to: "E02", from: ["E01"], group: "0" },
  { to: "E03", from: ["E01"], group: "0" },
  { to: "E04", from: ["E01"], group: "0" },
  { to: "E11", from: ["E10"], group: "0" },
  { to: "E12", from: ["E10"], group: "0" },
  { to: "E15", from: ["E13"], group: "0" },
  { to: "E17", from: ["E16"], group: "0" },
  { to: "E18", from: ["E15"], group: "0" },
  { to: "E19", from: ["E18"], group: "0" },
  { to: "E20", from: ["E18"], group: "0" },
  { to: "E24r", from: ["E24"], group: "0" },
  { to: "E25", from: ["E24"], group: "0" },
  { to: "E36", from: ["E20"], group: "0" },
  { to: "E37", from: ["E18", "E19"], group: "0" },
  { to: "E38", from: ["E20"], group: "ssr" }, // sole stated route; removed in S-noSSR
  { to: "E26", from: ["E25", "E38"], group: "0" },
  { to: "E27", from: ["E17", "E38"], group: "killing" },
  { to: "E27", from: ["E26"], group: "grapple" },
  { to: "E39", from: ["E23c", "E38"], group: "0" },
  { to: "E28", from: ["E39"], group: "0" },
  { to: "E29", from: ["E39"], group: "0" },
  { to: "E30", from: ["E28", "E23b"], group: "0" },
  { to: "E31", from: ["E29", "E23a"], group: "0" },
  { to: "E32a", from: ["E29"], group: "0" },
  { to: "E32b", from: ["E39"], group: "0" },
  { to: "E33", from: ["E32a", "E23a"], group: "point" },
  { to: "E33", from: ["E32b", "E23b"], group: "cup" },
  { to: "E34", from: ["E29", "E23a"], group: "0" },
];
/** Motive links: MOTIVATES in S, REQUIRES in variant L (conjunct in group "0"). */
export const MOTIVES: Array<[string, string]> = [
  ["E17", "E21"], ["E17", "E22"], ["E21", "E24"],
  ["E22", "E23a"], ["E22", "E23b"], ["E22", "E23c"],
  ["E08", "E09"], ["E12", "E13"], ["E17", "E18"],
];
export const ENABLES: Array<[string, string]> = [["E33", "E35"], ["E34", "E35"]];
export const PRECEDES: Array<[string, string]> = [["E01", "E03"], ["E19", "E20"], ["E24", "E24r"]];

export type Variant = "S" | "S-noSSR" | "L";

export function build(variant: Variant): Canon {
  const entities: Entity[] = EVENTS.map((e) => ({ id: `ev/${e}`, kind: "Event", name: e }));
  const edges: CausalEdge[] = [];
  const add = (kind: EdgeKind, from: string, to: string, group?: string): void => {
    edges.push({
      id: `edge/${kind}-${from}-${to}${group ? "-" + group : ""}`,
      kind, from: `ev/${from}`, to: `ev/${to}`, ...(group && kind === "REQUIRES" ? { group } : {}),
    });
  };
  const reqs: Req[] = REQ_S.filter((r) => !(variant === "S-noSSR" && r.group === "ssr")).map((r) => ({
    ...r, from: [...r.from],
  }));
  if (variant === "L") {
    for (const [from, to] of MOTIVES) {
      const hit = reqs.find((r) => r.to === to && r.group === "0");
      if (hit) hit.from.push(from);
      else reqs.push({ to, from: [from], group: "0" });
    }
  }
  for (const r of reqs) for (const f of r.from) add("REQUIRES", f, r.to, r.group);
  if (variant !== "L") for (const [f, t] of MOTIVES) add("MOTIVATES", f, t);
  for (const [f, t] of ENABLES) add("ENABLES", f, t);
  for (const [f, t] of PRECEDES) add("PRECEDES", f, t);
  const canon: Canon = {
    canonId: "canon/hamlet-graph-only", version: "0", entities, facts: [], edges,
    workBindings: [], hash: "",
  };
  canon.hash = hashCanon(canon);
  return canon;
}

export const INTERVENTIONS: Array<{ id: string; negate: string[]; variants: Variant[] }> = [
  { id: "P01", negate: ["N1"], variants: ["S"] },
  { id: "P02", negate: ["N2"], variants: ["S"] },
  { id: "P03", negate: ["E28"], variants: ["S"] },
  { id: "P04", negate: ["E23a"], variants: ["S"] },
  { id: "P05", negate: ["E23b"], variants: ["S"] },
  { id: "P06", negate: ["E23a", "E23b"], variants: ["S"] },
  { id: "P07", negate: ["E16"], variants: ["S"] },
  { id: "P08", negate: ["E17"], variants: ["S", "L"] },
  { id: "P09", negate: ["E10"], variants: ["S", "L"] },
  { id: "P10", negate: ["E08"], variants: ["S"] },
  { id: "P11", negate: ["E20"], variants: ["S", "S-noSSR"] },
];

export function statuses(variant: Variant, negate: string[]): Record<string, string> {
  const ws = derive(build(variant), negate.map((n) => negateEvent(`ev/${n}`)));
  const out: Record<string, string> = {};
  for (const e of EVENTS) out[e] = ws.statuses[`ev/${e}`] ?? "(absent)";
  return out;
}

function main(): void {
  for (const variant of ["S", "S-noSSR", "L"] as Variant[]) {
    const base = statuses(variant, []);
    const notEst = Object.entries(base).filter(([, v]) => v !== "ESTABLISHED");
    console.log(`\n### baseline, variant ${variant}: ${EVENTS.length} events; not ESTABLISHED: ${notEst.length ? JSON.stringify(notEst) : "none"}`);
  }
  for (const iv of INTERVENTIONS) {
    for (const variant of iv.variants) {
      const base = statuses(variant, []);
      const got = statuses(variant, iv.negate);
      const changed = EVENTS.filter((e) => got[e] !== base[e]);
      const byLabel = (l: string): string[] => changed.filter((e) => got[e] === l);
      const unchanged = EVENTS.filter((e) => got[e] === base[e]);
      console.log(`\n${iv.id} negate ${iv.negate.join("+")} [${variant}]`);
      console.log(`  EXCLUDED:    ${byLabel("EXCLUDED").join(" ") || "-"}`);
      console.log(`  UNSUPPORTED: ${byLabel("UNSUPPORTED").join(" ") || "-"}`);
      const other = changed.filter((e) => !["EXCLUDED", "UNSUPPORTED"].includes(got[e]!));
      if (other.length) console.log(`  OTHER:       ${other.map((e) => `${e}=${got[e]}`).join(" ")}`);
      console.log(`  unchanged:   ${unchanged.length} of ${EVENTS.length}`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
