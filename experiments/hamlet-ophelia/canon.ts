/**
 * The Hamlet/Ophelia canon, encoded from the graph declared in predictions.md
 * section 5b. Edges come from the same tables as graph-consequences.ts, and
 * check-fidelity.ts verifies those tables against the document, so this file
 * adds NO edge the document does not declare (rule 2 of the run).
 *
 * What the encoding adds beyond the graph: Character entities, speaker-indexed
 * claim facts (section 4), and, in variants, Works (P13), crown facts (P14) and a
 * same-cell contradiction probe (P17).
 *
 * Source: Project Gutenberg #1524, one edition, unreconciled with the early texts.
 */
import type { Canon, Entity, Fact, WorkBinding, CausalEdge } from "../../src/canon/types";
import { hashCanon } from "../../src/canon/hash";
import { build, EVENTS, type Variant } from "./graph-consequences";

const NAMES: Record<string, string> = {
  E01: "Claudius poisons the old king", E02: "Claudius marries Gertrude", E03: "Claudius is crowned",
  E04: "The Ghost charges Hamlet", E05: "Hamlet says he may feign", E06: "Laertes warns Ophelia",
  E07: "Polonius forbids her contact with Hamlet", E08: "Ophelia repels Hamlet's letters and access",
  E09: "Hamlet appears before Ophelia, disordered", E10: "Polonius proposes the staged meeting",
  E11: "The King and Polonius set to watch", E12: "The Hamlet-Ophelia exchange",
  E13: "The King resolves to send Hamlet away", E14: "The Mousetrap; the King breaks off",
  E15: "The King commissions the voyage", E16: "Polonius hides in the Queen's room",
  E17: "Hamlet kills Polonius", E18: "Hamlet shipped with the King's letter ordering his death",
  E19: "Hamlet substitutes the commission", E20: "Pirate fight; Hamlet taken",
  E21: "Ophelia is distracted", E22: "Laertes returns with the crowd",
  E23a: "Laertes plans to anoint his point", E23b: "Claudius plans a poisoned chalice",
  E23c: "Claudius and Laertes arrange the wager and duel", E24: "Ophelia drowns",
  E24r: "Gertrude reports the drowning", E25: "Ophelia is buried",
  E26: "Laertes and Hamlet grapple at the grave", E27: "Hamlet asks Laertes's pardon, blaming madness",
  E28: "Gertrude drinks the cup", E29: "Laertes wounds Hamlet; rapiers change; Hamlet wounds Laertes",
  E30: "Gertrude dies", E31: "Laertes dies", E32a: "Hamlet stabs Claudius with the envenomed point",
  E32b: "Hamlet forces Claudius to drink the cup", E33: "Claudius dies", E34: "Hamlet dies",
  E35: "Fortinbras announces a claim", E36: "Hamlet's letters reach the King",
  E37: "Rosencrantz and Guildenstern put to death in England", E38: "Hamlet is back in Denmark",
  E39: "The duel begins", N1: "Polonius sends Reynaldo to Paris", N2: "Polonius counsels Laertes",
};

const CHARACTERS = ["hamlet", "ophelia", "claudius", "gertrude", "polonius", "laertes", "oldking", "fortinbras"];

const claim = (id: string, subject: string, predicate: string, object: string): Fact => ({
  id: `fact/${id}`, subject: `char/${subject}`, predicate, object, validFrom: null, validTo: null, source: "canon",
});

/** Speaker-indexed claims (section 4): stored, never world facts. */
const CLAIMS: Fact[] = [
  claim("c-hamlet-to-gertrude", "hamlet", "claimed_to_gertrude_mental_state", "feigned"),
  claim("c-hamlet-to-laertes", "hamlet", "claimed_to_laertes_mental_state", "madness"),
  claim("c-gertrude-to-claudius", "hamlet", "claimed_by_gertrude_mental_state", "mad"),
  claim("c-claudius-reading", "hamlet", "claimed_by_claudius_mental_state", "not like madness"),
  claim("c-polonius-diagnosis", "hamlet", "diagnosis_by_polonius", "love, repulsed"),
  claim("c-claudius-distraction", "ophelia", "distraction_diagnosis_by_claudius", "her father's death"),
  claim("c-manner-gertrude", "ophelia", "death_manner_claimed_by_gertrude", "accident"),
  claim("c-manner-clown", "ophelia", "death_manner_claimed_by_clown", "deliberate"),
  claim("c-manner-priest", "ophelia", "death_manner_claimed_by_priest", "doubtful"),
  claim("c-claudius-reasons", "claudius", "stated_reason_not_prosecuting", "the Queen and public love"),
  claim("c-hamlet-belief", "hamlet", "believed_victim_when_stabbing", "the King"),
];

export interface Options {
  variant?: Variant;
  works?: boolean; // P13
  crown?: boolean; // P14
  sameCell?: boolean; // P17 probe
}

export function hamletCanon(opts: Options = {}): Canon {
  const variant = opts.variant ?? "S";
  const graph = build(variant);
  const entities: Entity[] = [
    ...CHARACTERS.map((c): Entity => ({ id: `char/${c}`, kind: "Character", name: c })),
    ...EVENTS.map((e): Entity => ({ id: `ev/${e}`, kind: "Event", name: NAMES[e] ?? e })),
  ];
  const facts: Fact[] = [...CLAIMS];
  const edges: CausalEdge[] = [...graph.edges];
  const workBindings: WorkBinding[] = [];
  const unspecified: string[] = [];

  if (opts.crown) {
    facts.push(
      { id: "fact/crown-oldhamlet", subject: "char/oldking", predicate: "holds_crown", object: true, validFrom: null, validTo: "ev/E01", source: "canon" },
      { id: "fact/crown-claudius", subject: "char/claudius", predicate: "holds_crown", object: true, validFrom: "ev/E03", validTo: "ev/E33", source: "canon" },
    );
    edges.push({ id: "edge/crown-excludes", kind: "EXCLUDES", from: "fact/crown-oldhamlet", to: "fact/crown-claudius" });
  }
  if (opts.works) {
    // Run 1 omitted these entities; inspectCanon rejected the bindings (class E, see report.md).
    entities.push(
      { id: "work/queen-account", kind: "Work", name: "The Queen's account of the drowning" },
      { id: "work/clown-account", kind: "Work", name: "The clown's account of the drowning" },
    );
    workBindings.push(
      { workId: "work/queen-account", events: ["ev/E24", "ev/E24r"] },
      { workId: "work/clown-account", events: ["ev/E24", "ev/ophelia-deliberate-act"] },
    );
    unspecified.push("ev/ophelia-deliberate-act");
  }
  if (opts.sameCell) {
    facts.push(
      { id: "fact/probe-state-feigned", subject: "char/hamlet", predicate: "mental_state", object: "feigned", validFrom: null, validTo: null, source: "canon" },
      { id: "fact/probe-state-mad", subject: "char/hamlet", predicate: "mental_state", object: "mad", validFrom: null, validTo: null, source: "canon" },
    );
  }

  const canon: Canon = {
    canonId: "canon/hamlet-ophelia", version: "0.1", entities, facts, edges, workBindings,
    ...(unspecified.length ? { unspecified } : {}), hash: "",
  };
  canon.hash = hashCanon(canon);
  return canon;
}
