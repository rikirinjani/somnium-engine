/**
 * Exploratory (NOT pre-registered). Hypothesis for an anomaly seen in the Hamlet
 * crown canon: a fact whose validTo event is decided LATER in the fixpoint than its
 * validFrom event stays TRUE, although the window has closed (decided values are
 * sticky). Synthetic: fact [S, T] where T sits at the end of a REQUIRES chain of
 * length n from a root. Expected by the window rule: FALSE for every n.
 */
import { derive } from "../../src/derive/world-state";
import { hashCanon } from "../../src/canon/hash";
import type { Canon, Entity, CausalEdge } from "../../src/canon/types";

function mk(n: number): Canon {
  const ids = ["S", ...Array.from({ length: n }, (_, i) => `C${i}`), "T"];
  const entities: Entity[] = ids.map((id) => ({ id: `ev/${id}`, kind: "Event", name: id }));
  const edges: CausalEdge[] = [];
  const chain = ["R0", ...ids.slice(1)];
  entities.push({ id: "ev/R0", kind: "Event", name: "R0" }, { id: "char/k", kind: "Character", name: "k" });
  for (let i = 1; i < chain.length; i++) edges.push({ id: `r${i}`, kind: "REQUIRES", from: `ev/${chain[i - 1]}`, to: `ev/${chain[i]}` });
  edges.push({ id: "x", kind: "EXCLUDES", from: "fact/w", to: "fact/z" }); // gives the facts judgments
  const c: Canon = { canonId: "canon/p14b", version: "0", entities, edges, workBindings: [], hash: "",
    facts: [{ id: "fact/z", subject: "char/k", predicate: "q", object: 2, validFrom: null, validTo: "ev/R0", source: "canon" }, { id: "fact/w", subject: "char/k", predicate: "p", object: 1, validFrom: "ev/S", validTo: "ev/T", source: "canon" }] };
  c.hash = hashCanon(c);
  return c;
}
for (const n of [0, 1, 3, 6]) {
  const w = derive(mk(n), []);
  console.log(`chain length to T = ${n + 1}: T=${w.judgments["ev/T"]?.truth} fact=${w.judgments["fact/w"]?.truth} effective=${w.facts.length}`);
}
