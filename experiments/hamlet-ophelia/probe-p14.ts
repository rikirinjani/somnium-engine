/**
 * Exploratory (NOT pre-registered) controls for P14. Synthetic canon: four root
 * events A<B<C<D, two crown-like facts joined by a fact-level EXCLUDES.
 *   succession: f1 [A,B], f2 [C,D]  (non-null validFrom on both)
 *   overlap:    f1 [A,C], f2 [B,D]  (windows overlap in narrative time, both close)
 *   openF2:     f1 [A,B], f2 [C,null] (f2 never closes)
 *   openBoth:   f1 [A,null], f2 [B,null] (genuinely simultaneous, both open)
 */
import { derive } from "../../src/derive/world-state";
import { hashCanon } from "../../src/canon/hash";
import type { Canon, Entity, Fact, CausalEdge } from "../../src/canon/types";

const ev = (id: string): Entity => ({ id: `ev/${id}`, kind: "Event", name: id });
const f = (id: string, from: string | null, to: string | null): Fact => ({
  id, subject: "char/k", predicate: "holds_crown", object: id, validFrom: from && `ev/${from}`, validTo: to && `ev/${to}`, source: "canon",
});
function mk(f1: [string | null, string | null], f2: [string | null, string | null], withExcl = true): Canon {
  const edges: CausalEdge[] = [
    { id: "p1", kind: "PRECEDES", from: "ev/A", to: "ev/B" }, { id: "p2", kind: "PRECEDES", from: "ev/B", to: "ev/C" },
    { id: "p3", kind: "PRECEDES", from: "ev/C", to: "ev/D" },
  ];
  if (withExcl) edges.push({ id: "x", kind: "EXCLUDES", from: "fact/f1", to: "fact/f2" });
  const c: Canon = { canonId: "canon/p14", version: "0", entities: [ev("A"), ev("B"), ev("C"), ev("D"), { id: "char/k", kind: "Character", name: "k" }],
    facts: [f("fact/f1", ...f1), f("fact/f2", ...f2)], edges, workBindings: [], hash: "" };
  c.hash = hashCanon(c);
  return c;
}
const show = (name: string, c: Canon): void => {
  const w = derive(c, []);
  const j = (id: string) => `${w.judgments[id]?.truth}/${w.judgments[id]?.support}`;
  console.log(`${name}: f1=${j("fact/f1")} f2=${j("fact/f2")} contradictions=${w.contradictions.length} effective=${JSON.stringify(w.facts.map((x) => x.id))}`);
};
show("succession  f1[A,B] f2[C,D]   ", mk(["A", "B"], ["C", "D"]));
show("overlap     f1[A,C] f2[B,D]   ", mk(["A", "C"], ["B", "D"]));
show("f2 open     f1[A,B] f2[C,-]   ", mk(["A", "B"], ["C", null]));
show("both open   f1[A,-] f2[B,-]   ", mk(["A", null], ["B", null]));
show("overlap, NO EXCLUDES edge     ", mk(["A", "C"], ["B", "D"], false));
