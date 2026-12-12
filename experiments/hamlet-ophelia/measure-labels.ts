/**
 * Measures the status labels the engine really emits, on a tiny synthetic canon
 * (not the Hamlet canon). Run before predictions.md was revised so that its
 * UNSUPPORTED / EXCLUDED / UNKNOWN labels are measured, not read from comments.
 *
 *   npx tsx experiments/hamlet-ophelia/measure-labels.ts
 */
import type { Canon, CausalEdge, Entity, WorkBinding } from "../../src/canon/types";
import { hashCanon } from "../../src/canon/hash";
import { derive } from "../../src/derive/world-state";
import { negateEvent } from "../../src/timeline/types";

const ev = (id: string): Entity => ({ id: `ev/${id}`, kind: "Event", name: id });
const req = (from: string, to: string, group?: string): CausalEdge => ({
  id: `edge/${from}-req-${to}${group ? "-" + group : ""}`, kind: "REQUIRES", from: `ev/${from}`, to: `ev/${to}`, ...(group ? { group } : {}),
});
const oth = (kind: CausalEdge["kind"], from: string, to: string): CausalEdge => ({
  id: `edge/${from}-${kind}-${to}`, kind, from: `ev/${from}`, to: `ev/${to}`,
});

// a: root.  b REQ a.  c REQ b (transitive).  d: group g1 [a] OR group g2 [x].  x: root.
// m: MOTIVATES from a only (a root otherwise).  n: ENABLES from a only.
// h: REQ a AND z (two conjuncts, one group).  z: root.
// u: REQ ev/ghost, where ghost is referenced, never declared, listed in unspecified.
// p: REQ b AND q in one group; q root.  Work w1 over [a,b], w2 over [u], w3 over [m].
const names = ["a", "b", "c", "d", "x", "m", "n", "h", "z", "u", "p", "q"];
const entities: Entity[] = names.map(ev);
const edges: CausalEdge[] = [
  req("a", "b"), req("b", "c"),
  req("a", "d", "g1"), req("x", "d", "g2"),
  oth("MOTIVATES", "a", "m"), oth("ENABLES", "a", "n"),
  req("a", "h"), req("z", "h"),
  req("ghost", "u"),
  req("b", "p"), req("q", "p"),
];
const workBindings: WorkBinding[] = [
  { workId: "work/w1", events: ["ev/a", "ev/b"] },
  { workId: "work/w2", events: ["ev/u"] },
  { workId: "work/w3", events: ["ev/m"] },
];
const canon: Canon = {
  canonId: "canon/measure", version: "0", entities, facts: [], edges, workBindings,
  unspecified: ["ev/ghost"], hash: "",
};
canon.hash = hashCanon(canon);

const show = (title: string, ws: ReturnType<typeof derive>) => {
  console.log(`\n== ${title}`);
  console.log(names.map((n) => `${n}=${ws.statuses[`ev/${n}`] ?? "(absent)"}`).join("  "));
  console.log("works:", JSON.stringify(ws.workStatuses));
  console.log("contradictions:", ws.contradictions?.length ?? "n/a");
};
show("baseline", derive(canon, []));
show("negate a", derive(canon, [negateEvent("ev/a")]));
show("negate x", derive(canon, [negateEvent("ev/x")]));
show("negate a and x", derive(canon, [negateEvent("ev/a"), negateEvent("ev/x")]));
show("negate z", derive(canon, [negateEvent("ev/z")]));
show("negate b", derive(canon, [negateEvent("ev/b")]));
