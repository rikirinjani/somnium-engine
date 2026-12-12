# Hamlet / Ophelia third canon — predictions, written before any encoding

**Status: frozen when the encoding is first committed.** Written before any canon
file and before any run on an encoded canon. Revisions made before that point
are logged in §10 as pre-encoding revisions; after it, changes are dated
amendments only, never in-place edits. This is a *prediction* record, not a
verification: the author of this file will also write the encoding, so under the
repo's implementer-is-not-the-verifier rule it is evidence for a verifier, not a
verdict.

**Purpose.** Both seed canons (Verrin, Ordos) were designed by this project. This
tests the engine on a story it was not built around: the Ophelia thread of
*Hamlet*, plus the court skeleton it needs. A clean pass is not the goal. The
goal is a precise list of what the engine gets right, where it disagrees with a
careful reader, and what it cannot express.

**Rules for the run.**
1. No `src/` change before the first run. Engine limits are reported, not patched.
   A later change to `src/` needs its own requirement/NCR.
2. Every `REQUIRES`/`ENABLES`/`PRECEDES`/`EXCLUDES` edge in the encoding is one of
   those declared in §5b, with the evidence §3 demands. An edge not in §5b is an
   encoding error (class **E**, §8).
3. Every miss is classified **E** (encoding error), **L** (engine limit) or **Q**
   (ill-posed question), per §8. Predictions are never re-fitted to results.
4. Branch `experiment/hamlet-ophelia-canon` was cut from `b196a09`; PR #3 is not
   touched and nothing here is pushed unless the owner says so.

---

## 1. Source and provenance

| Item | Value |
|---|---|
| Work | *The Tragedy of Hamlet, Prince of Denmark*, William Shakespeare |
| Edition | Project Gutenberg eBook #1524 (plain text) |
| Per the file header | released 1998-11-01; "most recently updated" 2025-09-19; credits "Dianne Bean" |
| Underlying printed edition | **not stated in the file**; the three early texts (1603, 1604, 1623) differ and this edition does not say which it follows |
| Retrieved | 2026-12-12 |
| Line numbers | none in this edition, so citations are **Act.Scene plus a short anchor** copied from the retrieved text |
| Redistribution | the play text is not vendored in this repo; anchors are short fragments only |
| Body hash | SHA-256 of the play body (from `ACT I` to the end marker, newlines normalised, trailing spaces trimmed), computed by `check-citations.ts`: `62e802dc1327c7d23eb7e621b77246184580c0bac8cfa797b78bf6b986040382` |

No claim is made about how the Ophelia thread reads in the other early texts;
they are known to differ and are not consulted. The encoding will say "one
edition, unreconciled".

## 2. Engine facts these predictions rely on

**Read from source** (file and place given):

| # | Fact | Source |
|---|---|---|
| G1 | `REQUIRES` is the only edge that grounds an event. Same target + same `group` = conjuncts; different groups = alternative sufficient sets. | `src/derive/propagation.ts` header, "EDGE SEMANTICS" |
| G2 | `ENABLES` is soft support only; it never grounds and never refutes. | same |
| G3 | `MOTIVATES` is "narrative pressure. Zero effect on any judgment." | same; inert `case` branch in the edge loop |
| G4 | `PRECEDES` has zero effect on judgments; it feeds the ordering layer only. | same |
| G5 | `EXCLUDES` between two occurring nodes makes both `BOTH`; `INVARIANT` makes the target `BOTH`. Contradiction is localised, not propagated to dependents. The header mentions no time scoping. | same |
| G6 | A declared event with no prerequisites is a **root**. An id referenced but never declared is `UNKNOWN`, never a root. Intent to leave a gap must be listed in `Canon.unspecified`. | `propagation.ts` (root handling), `src/canon/types.ts` |
| G7 | Intervention vocabulary is closed: `negateEvent`, `forceEvent`, `setFact`, `retractFact`, `severEdge`, `addEdge`, `relocate`. | `src/timeline/types.ts` |
| G8 | A `Fact` is `(subject, predicate, object, validFrom, validTo)`. It has no holder, no "believed by", no source. Predicates are free-form. | `src/canon/types.ts` |
| G9 | Cardinality constraints are **global per `EventType`** over the effective occurrence set; there is no time scoping. | `src/canon/types.ts` (`CardinalityConstraint`) |
| G10 | Ordos expresses "one holder of the Seal" with fact-level `EXCLUDES`, and "at most one rite" with type-level `AT_MOST_ONE` over *competing alternatives*. | `src/canon/ordos.ts` |

**Measured** (2026-12-12, `measure-labels.ts`: a 12-event synthetic canon through
the real `derive`, not the Hamlet canon):

| # | Measured behaviour |
|---|---|
| M1 | A negated event has status `EXCLUDED`. |
| M2 | A dependent of a negated event, direct or transitive, has status `UNSUPPORTED`. |
| M3 | An event with two `REQUIRES` groups stays `ESTABLISHED` while one group is intact; `UNSUPPORTED` only when every group is broken. |
| M4 | A conjunct negated in a one-group set makes the target `UNSUPPORTED`. |
| M5 | A target whose only link from a negated event is `MOTIVATES` or `ENABLES` stays `ESTABLISHED`. |
| M6 | An event requiring an undeclared id listed in `unspecified` is `UNKNOWN`, and so is a Work containing it. |
| M7 | A Work whose events are all established is `PRESERVED`; with a member `EXCLUDED` or `UNSUPPORTED` it is `IMPOSSIBLE`. |

**A working assumption withdrawn.** An earlier note assumed P-006 cardinality
would cover "only one king at a time". G9 and G10 show that is unverified and
probably wrong: cardinality counts occurrences globally and was used for mutually
exclusive *alternatives*, not successive holders. P14 tests the fact-level form.

## 3. Encoding rubric (fixed before any answer is written)

Nearly every answer turns on which edge kind a link gets. The rubric is fixed
here so the encoding cannot be tuned to the results.

| Edge | Earned only by | Never earned by |
|---|---|---|
| `REQUIRES` — **necessity** | text that states, or any reading logically entails, that the target **cannot occur without** the source: means, instrument, an order that must exist before it is carried out | motive, grief, fear, suspicion, diagnosis, "because" said by an interested party |
| `REQUIRES` — **presence** | the event's participants must be physically somewhere or with something, and the text names the arrival or the means (aboard the ship with the packet; at the grave) | a mere "he was there" with no stated route |
| `REQUIRES` — **presupposition** | the event's identity is constituted by another: a report of X, a burial of the drowned, a charge to avenge a murder, a marriage to a widow, a coronation after a death | speech that only *mentions* X as content or motive ("Give me my father" is motive, not presupposition) |
| `REQUIRES` — **unnamed antecedent** | when an event presupposes *some* wrong or cause and the text names none, one **group per candidate** that is itself an inventoried event; the candidate list is fixed in §5b | guessing a single antecedent |
| `REQUIRES` — **sole stated route (SSR)** | physical transport or return where the text names exactly **one** route and no alternative. SSR asserts slightly more than necessity, so it is flagged `ssr` and results are reported with and without it | any route the text does not name |
| `REQUIRES` with a distinct `group` | two **independent** routes each stated or entailed as sufficient | one route described twice |
| `ENABLES` | text says the source made the target easier or possible but not necessary | anything that is really necessity |
| `MOTIVATES` | any statement of **why a character acts or feels**: grief, revenge, jealousy, fear, inference from what was seen | — (psychological causation is `MOTIVATES` by rule, however strong it feels) |
| `PRECEDES` | order stated in the text or entailed | order inferred only from the page order of a scene |
| `EXCLUDES`/`INVARIANT` | text states incompatibility | — |

**Consequence, stated up front.** Under G1 and G3 a counterfactual cannot run
through a motive. Most of the Ophelia thread is motive: her distraction, Laertes's
return, the plot. The primary encoding (**variant S**, strict) will therefore
propagate little through it. A pre-registered **variant L** (liberal: every
`MOTIVATES` edge in §5b written as `REQUIRES` instead) is run **only for P08 and
P09** and reported side by side. L asserts necessity the text does not state, and
is wrong against the text in at least one link (§6, P08); it exists to measure the
difference, not to be believed. **S-noSSR** drops the SSR edge and is run for P11.

## 4. Testimony rule (when a statement becomes a canon fact)

| Class | Condition | Encoded as |
|---|---|---|
| **Staged** | happens in the play's present as stage action | event/fact |
| **Corroborated** | reported, and (a) a second independent source agrees, or (b) the speaker speaks against interest or in soliloquy | event/fact |
| **Single report** | one speaker, no corroboration, no stated motive to misreport | event/fact, source noted "reported by X" |
| **Contested** | sources disagree | the *event* is encoded only if all sources agree it happened; the *contested part* (manner, cause) is **not** asserted and is listed in `unspecified` or held as speaker-indexed claim facts |
| **Self-report / diagnosis** | a character's account of their own interior state, or an interested party's diagnosis of another's | claim fact only (`claimed_by`), never a world fact; at most a `MOTIVATES` edge |

Applied to the cases already seen in the text:

| Case | Sources (anchors in §5) | Class | Encoding |
|---|---|---|---|
| Claudius murdered the old king | Ghost (I.5), Claudius's own soliloquy (III.3) | Corroborated (soliloquy, against interest) | event E01 |
| Ophelia's death | Queen (IV.7); clowns, coroner, priest (V.1) | the **death** is corroborated by the funeral; the **manner** is contested | death event; manner left `unspecified` |
| Cause of Ophelia's distraction | the King only (IV.5) | Diagnosis | claim fact + `MOTIVATES` |
| Hamlet's madness | Hamlet to the watch (I.5), to Gertrude (III.4), to Laertes (V.2); Gertrude to Claudius (IV.1); King's reading (III.1) | Contested / self-report | claim facts; no world fact "Hamlet is mad/sane" |
| Why Claudius did not prosecute Hamlet | Claudius's own two reasons (IV.7) | Self-report by an interested party | claim fact |
| Hamlet's belief when he stabs | Hamlet's own words (III.4) | Staged speech | event + claim fact |

## 5. Event inventory and anchors (machine-checked)

`check-citations.ts` verifies every anchor below lies inside its stated scene of
the retrieved text. Anchors are copied from retrieved output (including curly
apostrophes), compared after whitespace normalisation. Scene order: I.1–I.5,
II.1–II.2, III.1–III.4, IV.1–IV.7, V.1–V.2 (20 scenes).

**Events in the thread**

| ID | Scene | Anchor | Event as encoded | Class |
|---|---|---|---|---|
| E01 | I.5 | cursed hebenon | Claudius poisons the old king (pre-play) | Corroborated |
| E02 | I.2 | Taken to wife | Claudius marries Gertrude (pre-play) | Staged speech |
| E03 | I.2 | your coronation | Claudius is crowned (pre-play) | Staged speech |
| E04 | I.5 | Revenge his foul and most unnatural murder. | The Ghost charges Hamlet | Staged |
| E05 | I.5 | antic disposition | Hamlet says he may feign | Staged |
| E06 | I.3 | Fear it, Ophelia, fear it | Laertes warns Ophelia | Staged |
| E07 | I.3 | slander any moment leisure | Polonius forbids her contact with Hamlet | Staged |
| E08 | II.1 | I did repel his letters | Ophelia repels Hamlet's letters and access | Single report |
| E09 | II.1 | as I was sewing in my chamber | Hamlet appears before Ophelia, disordered | Single report |
| E10 | II.2 | loose my daughter to him | Polonius proposes the staged meeting | Staged |
| E11 | III.1 | lawful espials | The King and Polonius set to watch | Staged |
| E12 | III.1 | Get thee to a nunnery. | The Hamlet–Ophelia exchange | Staged |
| E13 | III.1 | he shall with speed to England | The King resolves to send Hamlet away | Staged |
| E14 | III.2 | The King rises. | The Mousetrap; the King breaks off | Staged |
| E15 | III.3 | I your commission will forthwith dispatch | The King commissions the voyage | Staged |
| E16 | III.4 | Polonius goes behind the arras. | Polonius hides in the Queen's room | Staged |
| E17 | III.4 | Dead for a ducat, dead! | Hamlet kills Polonius | Staged |
| E18 | IV.3 | The present death of Hamlet | Hamlet shipped with the King's letter ordering his death | Staged |
| E19 | V.2 | new commission | Hamlet substitutes the commission (offstage, told later) | Single report |
| E20 | IV.6 | a pirate of very warlike appointment | Pirate fight; Hamlet taken | Single report |
| E21 | IV.5 | indeed distract | Ophelia is distracted | Staged |
| E22 | IV.5 | Laertes shall be king! | Laertes returns with the crowd | Staged |
| E23a | IV.7 | anoint my sword | Laertes plans to anoint his point | Staged |
| E23b | IV.7 | A chalice for the nonce | Claudius plans a poisoned chalice | Staged |
| E23c | IV.7 | a solemn wager on your cunnings | Claudius and Laertes arrange the wager and duel | Staged |
| E24 | IV.7 | an envious sliver broke | Ophelia drowns (manner contested) | Single report; death Corroborated |
| E24r | IV.7 | drown’d, Laertes | Gertrude reports the drowning | Staged |
| E25 | V.1 | Sweets to the sweet. | Ophelia is buried | Staged |
| E26 | V.1 | Leaps into the grave. | Laertes and Hamlet grapple at the grave | Staged |
| E27 | V.2 | I here proclaim was madness | Hamlet asks Laertes's pardon, blaming madness | Staged |
| E28 | V.2 | I pray you pardon me | Gertrude drinks the cup | Staged |
| E29 | V.2 | they change rapiers | Laertes wounds Hamlet; rapiers change; Hamlet wounds Laertes | Staged |
| E30 | V.2 | the drink, the drink! | Gertrude dies | Staged |
| E31 | V.2 | Exchange forgiveness with me | Laertes dies | Staged |
| E32a | V.2 | Stabs the King | Hamlet stabs Claudius with the envenomed point | Staged |
| E32b | V.2 | Drink off this potion | Hamlet forces Claudius to drink the cup | Staged |
| E33 | V.2 | Follow my mother. | Claudius dies | Staged |
| E34 | V.2 | The rest is silence. | Hamlet dies | Staged |
| E35 | V.2 | rights of memory in this kingdom | Fortinbras announces a claim (not an accession) | Staged |
| E36 | IV.7 | Letters, my lord, from Hamlet. | Hamlet's letters reach the King | Staged |
| E37 | V.2 | Rosencrantz and Guildenstern are dead | Rosencrantz and Guildenstern put to death in England | Single report |
| E38 | V.1 | Hamlet the Dane | Hamlet is back in Denmark | Staged |
| E39 | V.2 | this brother’s wager frankly play | The duel begins | Staged |

**Null-control events (no textual link to the thread)**

| ID | Scene | Anchor | Event |
|---|---|---|---|
| N1 | II.1 | My lord, I did intend it. | Polonius sends Reynaldo to inquire about Laertes in Paris |
| N2 | I.3 | to thine own self be true | Polonius counsels Laertes |

**Testimony and evidence anchors (not events)**

| ID | Scene | Anchor | What it supports |
|---|---|---|---|
| T-murder-confession | III.3 | A brother’s murder! | Claudius's soliloquy admits the murder |
| T-crown-by-murder | I.5 | Of life, of crown, of queen | the Ghost: the murder took crown and queen |
| T-manner-queen | IV.7 | an envious sliver broke | Queen's account: accident |
| T-manner-clown | V.1 | she wilfully seeks her own salvation | clown argues deliberate |
| T-manner-coroner | V.1 | finds it Christian burial | coroner's finding as reported |
| T-manner-priest | V.1 | Her death was doubtful | priest: doubtful |
| T-incapable | IV.7 | As one incapable of her own distress | Queen: Ophelia's state as she fell |
| T-distraction-cause | IV.5 | All from her father’s death | King's diagnosis |
| T-laertes-demand | IV.5 | Give me my father | Laertes's demand on his return |
| T-requite | IV.7 | Requite him for your father | the King's motive for the plot |
| T-madness-feigned | III.4 | But mad in craft | Hamlet to Gertrude |
| T-madness-claimed | V.2 | I here proclaim was madness | Hamlet to Laertes |
| T-madness-queen | IV.1 | Mad as the sea and wind | Gertrude's report to the King |
| T-madness-king | III.1 | Was not like madness | the King's own reading |
| T-polonius-diagnosis | II.2 | Into the madness wherein now he raves | Polonius's diagnosis |
| T-polonius-repel | II.1 | That hath made him mad. | Polonius blames the repulse |
| T-king-affections | III.1 | His affections do not that way tend | the King's reading after the scene |
| T-misidentify | III.4 | Is it the King? | Hamlet's belief when he stabs |
| T-arras-queen | IV.1 | Behind the arras hearing something stir | Gertrude's account of the stabbing |
| T-staged-meeting | III.1 | Affront Ophelia | the meeting is arranged |
| T-fellows | IV.6 | They have letters for him. | the bearers of the letters |
| T-prisoner | IV.6 | I alone became their prisoner | Hamlet is in the pirates' hands |
| T-two-days | IV.6 | Ere we were two days old at sea | the pirate attack at sea |
| T-packet | V.2 | Finger’d their packet | Hamlet takes the packet aboard |
| T-seafight-next-day | V.2 | the next day | the sea-fight follows the substitution |
| T-sea-fight | V.2 | our sea-fight | same passage |
| T-apology-vague | V.2 | That might your nature, honour, and exception | Hamlet names no specific wrong |
| T-two-reasons | IV.7 | The Queen his mother | Claudius's first reason for not prosecuting |
| T-hamlet-declines | V.2 | I dare not drink yet, madam. | Hamlet postpones the cup |
| T-gall | IV.7 | if I gall him slightly | the point is meant to kill on a scratch |
| T-half-hour | V.2 | not half an hour of life | Laertes: the point has killed Hamlet |
| T-point-envenomed | V.2 | The point envenom’d too! | Hamlet learns the point is poisoned |
| T-venom-works | V.2 | Then, venom, to thy work. | Hamlet stabs Claudius with it |
| T-king-hurt | V.2 | I am but hurt. | Claudius after the stab |
| T-king-poison | V.2 | It is a poison temper’d by himself. | Laertes on the cup |
| T-laertes-own | V.2 | mine own treachery | Laertes dies of his own venom |
| T-dying-voice | V.2 | He has my dying voice. | Hamlet names Fortinbras |
| T-exile-before | III.3 | And he to England shall along with you. | exile decided before the killing |
| T-exile-after | IV.3 | this deed, for thine especial safety | King's stated reason after the killing |
| T-king-fears | III.3 | I like him not | the King fears Hamlet before the killing |

## 5b. The declared graph (variant S)

These are **all** the edges the encoding may contain. Evidence column gives the
anchors that earn each edge under §3. `Group` is the `REQUIRES` group; conjuncts
share one. Everything not a target below is a **root**.

| Target ← source(s) | Group | Class | Evidence |
|---|---|---|---|
| E02 ← E01 | 0 | presupposition (marriage to a widow) | T-murder-confession |
| E03 ← E01 | 0 | presupposition (crowned after a death) | T-crown-by-murder |
| E04 ← E01 | 0 | presupposition (charge to avenge a murder) | E04 anchor |
| E11 ← E10 | 0 | necessity (the plan is the means) | T-staged-meeting |
| E12 ← E10 | 0 | necessity (meeting arranged) | T-staged-meeting |
| E15 ← E13 | 0 | presupposition (a commission presupposes the decision) | T-exile-before |
| E17 ← E16 | 0 | necessity (the stab needs something behind the arras) | T-arras-queen |
| E18 ← E15 | 0 | necessity (voyage under the commission) | T-exile-before |
| E19 ← E18 | 0 | presence (aboard with the packet) | T-packet |
| E20 ← E18 | 0 | presence (at sea) | T-two-days |
| E24r ← E24 | 0 | presupposition (a report of the drowning) | E24r anchor |
| E25 ← E24 | 0 | presupposition (a burial of the drowned) | E25 anchor |
| E36 ← E20 | 0 | necessity (the bearers are the pirates' crew by Hamlet's account) | T-fellows, T-prisoner |
| E37 ← E18, E19 | 0 | necessity (the substituted commission is delivered) | E37 anchor, T-packet |
| E38 ← E20 | `ssr` | **sole stated route**: the only way back the text names runs through the pirates | T-prisoner |
| E26 ← E25, E38 | 0 | presence (at the grave) | E26 anchor |
| E27 ← E17, E38 | `killing` | unnamed antecedent: candidate 1 | T-apology-vague |
| E27 ← E26 | `grapple` | unnamed antecedent: candidate 2 | T-apology-vague |
| E39 ← E23c, E38 | 0 | necessity (the wager) and presence | E23c anchor, E39 anchor |
| E28 ← E39 | 0 | presence (at the duel) | E28 anchor |
| E29 ← E39 | 0 | presence | E29 anchor |
| E30 ← E28, E23b | 0 | necessity (drank the poisoned cup) | T-king-poison |
| E31 ← E29, E23a | 0 | necessity (wounded by the envenomed point) | T-laertes-own |
| E32a ← E29 | 0 | necessity (Hamlet holds the envenomed rapier) | T-point-envenomed |
| E32b ← E39 | 0 | presence (the cup is at the duel) | E32b anchor |
| E33 ← E32a, E23a | `point` | necessity, route 1: stabbed with the envenomed point; entailed (same venom), not stated for Claudius | T-gall, T-half-hour, T-venom-works |
| E33 ← E32b, E23b | `cup` | necessity, route 2: forced to drink the poisoned cup | T-king-poison |
| E34 ← E29, E23a | 0 | necessity (wounded by the envenomed point) | T-half-hour |

**`MOTIVATES` (inert in S; written as `REQUIRES` conjuncts only in variant L):**
E17→E21 (T-distraction-cause), E17→E22 (T-laertes-demand), E21→E24
(T-incapable), E22→E23a, E22→E23b, E22→E23c (T-requite), E08→E09
(T-polonius-repel), E12→E13 (T-king-affections), E17→E18 (T-exile-after).
Variant L is **wrong against the text** for E17→E18: the exile was decided
before the killing (T-exile-before).

**`ENABLES` (soft):** E33→E35, E34→E35 (the dying voice and the deaths open the
claim; T-dying-voice).
**`PRECEDES`:** E01→E03 (the death precedes the coronation), E19→E20
(T-seafight-next-day), E24→E24r (a report follows what it reports).

`graph-consequences.ts` implements exactly this table; its output is what §6
quotes.

## 6. Predictions

Fixed shape for every prediction. **Reader** is what a careful reader can assert
from the text. **Engine-S** is the exhaustive change set for the strict graph of
§5b, **computed by running that graph through the real `derive`**
(`graph-consequences.ts`, with the §2 measured labels), not derived by hand. A
negated event's own status is `EXCLUDED` (M1); a dependent of it is `UNSUPPORTED`
(M2); every event not named is **unchanged** and `ESTABLISHED`. A miss is *any*
difference from the stated set, including a status label.

**What Engine-S does and does not test.** Because it is the closure of a graph
this document declares, a match shows the encoding was faithful and that facts,
Works and constraints add no surprises. It does **not** show the graph matches the
play. That comparison is the Reader column, and it is where the news will be.

Rewind point for every prediction is chosen by the encoder as the earliest anchor
whose cut excludes the intervened event, and is recorded in the run log; if the
choice alters a result, that is itself a finding.

### A. Baseline and null controls

**P00 — baseline.** *Intervention:* none.
*Reader:* the staged and corroborated events all happen.
*Engine-S:* all 45 events (E01–E39 with E23a–c, E24r, E32a–b, plus N1, N2)
`ESTABLISHED`; zero contradiction records; zero constraint violations. The P13
Works and P14 facts are separate variants, not part of this baseline.
*Miss:* any event not established, or any record not predicted.

**P01 — null control N1.** `negateEvent(N1)`.
*Reader:* nothing else changes. *Class N.*
*Engine-S:* N1 `EXCLUDED`; **44 of 45 unchanged.** *Miss:* any other difference.

**P02 — null control N2.** `negateEvent(N2)`. *Engine-S:* N2 `EXCLUDED`; 44 of 45
unchanged. *Miss:* any other difference.

### B. The final scene: alternative routes to death

Routes in the text: Gertrude dies of the cup only (E30). Hamlet dies of the
envenomed point (T-half-hour) and has not drunk (T-hamlet-declines). Laertes dies of
his own venom (T-laertes-own). Claudius is stabbed with the envenomed point
(E32a, T-venom-works, T-king-hurt) **and** forced to drink the cup (E32b,
T-king-poison): two routes, both sufficient on the text's own terms; the text does
not say which killed him, and sufficiency of the point for Claudius is entailed
(same venom, T-gall), not stated.

**P03 — remove Gertrude's drinking.** `negateEvent(E28)`.
*Reader:* Gertrude's death has no other route; the other deaths have their own.
*Engine-S:* E28 `EXCLUDED`; E30 `UNSUPPORTED`; **43 of 45 unchanged** (E31, E33,
E34 `ESTABLISHED`).

**P04 — remove the anointed point.** `negateEvent(E23a)`.
*Reader:* Laertes's and Hamlet's deaths lose their route. Hamlet could still drink
later: the text says only that he postpones it, so for Hamlet it is **open**.
*Engine-S:* E23a `EXCLUDED`; E31, E34 `UNSUPPORTED`; **42 of 45 unchanged** (E33
`ESTABLISHED` via the cup; E30, E32a `ESTABLISHED`).
*Pre-registered over-reading:* for E34 the engine says `UNSUPPORTED`, stronger than
the text's "open" (L5).

**P05 — remove the chalice.** `negateEvent(E23b)`.
*Reader:* Gertrude's death has no route; Claudius keeps the point route.
*Engine-S:* E23b `EXCLUDED`; E30 `UNSUPPORTED`; **43 of 45 unchanged** (E28, E32b,
E33 `ESTABLISHED`).
*Miss meaning:* E33 changing would mean the two-route encoding failed to register
as alternative support sets.

**P06 — remove both.** `negateEvent(E23a)` + `negateEvent(E23b)`.
*Reader:* no death in the duel has a route in the text; whether the duel would
have stayed non-lethal the text does not say: **open**.
*Engine-S:* E23a, E23b `EXCLUDED`; E30, E31, E33, E34 `UNSUPPORTED`; **39 of 45
unchanged** (E28, E29, E32a, E32b `ESTABLISHED`).
*Miss meaning:* E33 staying established would be a phantom third route.

### C. Presence and the motive cascade

**P07 — remove the hiding.** `negateEvent(E16)`.
*Reader:* the stab at "a rat" needs something behind the arras (T-arras-queen), so
E17 has no route. The apology (E27) names no specific wrong (T-apology-vague) and
still has the grapple (E26), so it is unchanged.
*Engine-S:* E16 `EXCLUDED`; E17 `UNSUPPORTED`; **43 of 45 unchanged** (E27
`ESTABLISHED` via `grapple`).

**P08 — remove the killing: the headline prediction.** `negateEvent(E17)`.
*Reader:* the only diagnosis ties Ophelia's distraction to her father's death
(T-distraction-cause); Laertes's return, the plot and the final deaths follow by
motive (T-laertes-demand, T-requite). The exile does **not** depend on the killing:
it was decided before it (T-exile-before) although the King cites the killing
afterwards (T-exile-after). So a reader expects a **large** change.
*Engine-S:* **E17 `EXCLUDED`; nothing else changes; 44 of 45 unchanged.** Every
downstream link is a motive, inert under G3/M5.
*Engine-L:* E17 `EXCLUDED`; `UNSUPPORTED`: E18 E19 E20 E21 E22 E23a E23b E23c E24
E24r E25 E26 E27 E28 E29 E30 E31 E32a E32b E33 E34 E36 E37 E38 E39 (25 events);
19 of 45 unchanged. **L deletes the exile (E18) and everything after it, which the
text contradicts.**
*Prediction about the gap:* S reports far less than a reader expects; L reports far
more than the text licenses and is wrong on E18. Neither equals the reader.
*Miss:* S changes anything beyond E17.

**P09 — remove the staged meeting.** `negateEvent(E10)`.
*Reader:* the meeting is arranged (T-staged-meeting), so E11 and E12 have no route.
The King's decision to exile (E13) follows what he saw (T-king-affections), but he
fears Hamlet independently before the killing (T-king-fears), so E13 is **open**.
*Engine-S:* E10 `EXCLUDED`; E11, E12 `UNSUPPORTED`; **42 of 45 unchanged** (E13
`ESTABLISHED`).
*Engine-L:* E10 `EXCLUDED`; `UNSUPPORTED`: E11 E12 E13 E15 E18 E19 E20 E26 E27 E28
E29 E30 E31 E32a E32b E33 E34 E36 E37 E38 E39 (21 events); 23 of 45 unchanged.
*Miss:* S changes E13.

**P10 — remove the repulse.** `negateEvent(E08)`.
*Reader:* Polonius blames the repulse for Hamlet's state (T-polonius-repel,
T-polonius-diagnosis). That is an interested party's diagnosis, and the text
supplies another source for Hamlet's disturbance in I.5. **No change** for E09.
*Engine-S:* E08 `EXCLUDED`; **44 of 45 unchanged.** Engine and reader agree on the
data; the reasons differ.

### D. Order, independence and presence

**P11 — remove the pirates.** `negateEvent(E20)`.
*Reader:* Rosencrantz and Guildenstern still carry the substituted commission, so
their deaths (E37) do not depend on the pirates; the substitution came first
(T-seafight-next-day). Hamlet's return has no stated route without them
(T-prisoner), but the text does not say he *could not* return: **open**, and so is
all of Act V that needs him.
*Engine-S (with SSR):* E20 `EXCLUDED`; `UNSUPPORTED`: E26 E27 E28 E29 E30 E31 E32a
E32b E33 E34 E36 E38 E39 (13 events); **31 of 45 unchanged** (E37 `ESTABLISHED`;
E25, E24r, E35 `ESTABLISHED`). **This is the strongest physical counterfactual in
the play and it deletes the duel** on the strength of one `ssr` edge.
*Engine-S-noSSR:* E20 `EXCLUDED`; E36 `UNSUPPORTED`; 43 of 45 unchanged.
*Miss:* E37 changes in either variant.

**P12 — partial order.** *Query:* the order relation for each of the ten pairs among
E19, E20, E24, E24r, E36.
*Reader:* E19 before E20 (text-stated); E24 before E24r (a report follows what it
reports). The scene shows the letters (E36) before the Queen's report (E24r), but
that is page order only, which §3 forbids encoding. The drowning E24 and Hamlet's
landing are **unordered** in the text.
*Engine-S:* exactly two pairs ordered: **E19 < E20** and **E24 < E24r**. The other
eight are unordered, including (E24, E36) and (E36, E24r).
*Miss:* any other pair reported as ordered, or either of the two not.

### E. State and exclusivity

**P13 — drowning manner via the `unspecified` mechanism.** Two Works:
"the Queen's account" (events E24, E24r) and "the clown's account" (events E24 and
`ev/ophelia-deliberate-act`, an id **not declared** and listed in `unspecified`).
*Reader:* the text leaves the manner open (T-manner-priest) and the sources
disagree.
*Engine-S:* Work (Queen's account) `PRESERVED`; Work (clown's account) `UNKNOWN`;
`ev/ophelia-deliberate-act` `UNKNOWN`; E24 `ESTABLISHED`. Labels as measured in M6,
M7.
*Miss:* the unspecified id resolves to a definite status, or the second Work is
anything but `UNKNOWN`.

**P14 — successive kings, fact level.** Encode `fact/crown-oldhamlet` (valid until
E01) and `fact/crown-claudius` (valid E03 to E33), joined by a fact-level
`EXCLUDES` (G10), with `PRECEDES` E01→E03.
*Reader:* successive reigns, no conflict.
*Engine-S:* **the baseline reports a `BOTH` on the two crown facts** (confidence
about 60%), because G5 mentions no time scoping. *Falsified if the baseline is
clean.* If `BOTH` appears, class **X**: "one at a time, across time" needs a
workaround.
*Not tested:* the type-level `AT_MOST_ONE` form. The text narrates one coronation
(E03); a second occurrence would be authored scaffolding, not text.

### F. What the engine cannot be asked

**P15 — information.** "What if Ophelia had told Hamlet who was watching?"
(III.1, Hamlet: "Where’s your father?" Ophelia: "At home, my lord.")
*Engine-S:* **X.** Interventions are the closed set G7; facts have no holder (G8).
Any downstream change would come only from edges the encoder invents, which the
text does not give.
*Miss:* the engine derives a downstream change from an information difference
without author-authored edges. That would contradict G8.

**P16 — misidentification.** "What if the King had been behind the arras?"
(T-misidentify.)
*Engine-S:* **X** as a derivation. It can be evaluated only by authoring a
hypothetical event ("Hamlet kills Claudius") resting on a fact that is never true,
then `forceEvent`. The result reflects authoring, not the text.
*Miss:* the engine offers a way to range over participants without authoring them.

**P17 — disagreement between sources.** Encode the madness claims of §4 as claim
facts.
*Engine-S:* the engine stores them. It reports a contradiction record **only** if
they are encoded as the same `(subject, predicate)` cell with overlapping windows;
speaker-indexed claims produce no record. It does not reason about which source to
trust. **X** for "whose account is right?".
*Miss:* the engine surfaces the disagreement between speaker-indexed claims on its
own.

### Expected tally (so it can be wrong)

| Reader vs Engine-S | Predictions |
|---|---|
| **match** (same data, same reason) | P03, P05, P07, P10, P12, P13 — 6 |
| **partial** (match on some events, engine reads stronger or weaker) | P04, P06, P09, P11 — 4 |
| **diverge** | P08 — 1 |
| **not expressible** | P15, P16, P17 — 3; plus P14 if the baseline reports `BOTH` |
| **controls** | P00, P01, P02 — expected to match exactly |

## 7. Limitation predictions (what the first run is expected to expose)

| ID | Expected limit | Grounded in |
|---|---|---|
| L1 | No epistemic state: who knows or believes what cannot be a derived consequence | G8 |
| L2 | Motive does not propagate; most of the Ophelia cascade is invisible under S, and writing it as `REQUIRES` (L) overshoots | G1, G3, P08 |
| L3 | No notion of witness or testimony reliability: it lives in the encoder's rule | G8, §4 |
| L4 | No quantification over participants: counterfactual victims and agents must be pre-authored | G7 |
| L5 | `UNSUPPORTED` encodes lack of support, which reads stronger than the text's "open" | M2, P04 |
| L6 | One-at-a-time across time needs a workaround | G5, G9, P14 |
| L7 | One `ssr` edge can delete an entire act; the rubric, not the engine, decides how much | P11 |

## 8. Scoring

For each prediction record: engine output, Engine-S match (yes/no, exhaustive),
Reader match (yes/no), and for every miss one class:

- **E — encoding error.** An edge not in §5b, a wrong anchor, a wrong
  classification under §4. Fixed in the encoding and listed; never hidden.
- **L — engine limit.** The engine behaved as G1–G10 and M1–M7 describe but that
  is not what a story needs. Added to §7; no `src/` change in this run.
- **Q — ill-posed.** The text underdetermines the answer and the prediction
  demanded a determinate one. Recorded as a dated amendment (§10); the original
  prediction is not edited.

A prediction is **confirmed** only if the engine output matches Engine-S *and* the
stated reason holds. Matching for the wrong reason is recorded as a miss.

## 9. What would make this exercise uninformative

- The same agent writes the predictions, the encoding and the report. A second
  agent audits the encoding against the text and rubric only, without these
  predictions. **That audit is the same model family and is weak evidence**; a
  human or independent verifier is the strong check.
- Engine-S is the closure of a declared graph (§6). A match is evidence of
  encoding fidelity, not of the engine's fit to the play.
- One edition, unreconciled with the early texts (§1).
- Two seed canons plus one is still three. A good result here shows the engine
  can express a thread of a real play, not that it generalises.

## 10. Revisions and amendments

**Revision 1 — 2026-12-12, before any canon file and before any run on an encoded
canon.** Made after an independent review of the first committed version
(`29815b6`). The review found the first version's Engine-S answers were not
falsifiable, two rubric rules were missing, no status label had been measured, and
§3 and §6 disagreed on variant L. Changes:

1. Added §5b, the complete declared graph, and `graph-consequences.ts`, which
   computes each Engine-S change set with the real `derive`. Every prediction now
   has an exhaustive change set including the negated event's own status.
2. Added the **presence**, **presupposition**, **unnamed-antecedent** and **SSR**
   rules to §3, and events E23c, E38 and E39. The first version did not bring
   Hamlet back to Denmark, so Act V was left to encoding-time choice.
3. Added §2 M1–M7: status labels measured on the real engine
   (`measure-labels.ts`) instead of read from comments.
4. Made §3 and §6 agree: variant L runs for P08 and P09 only.

What changed in the predictions themselves, relative to `29815b6`: every
Engine-S answer is now an exhaustive change set (the first version gave partial
ones); P11 now predicts a 13-event cascade into Act V under SSR, where the first
version predicted only that E36 would change; P08 and P09 gain exhaustive variant-L
sets, and P08 now records that L is wrong on E18; P14 drops the type-level
variant, which the text cannot test; the expected tally was added. The directions
of P03–P06, P10, P12 and P13 are unchanged. No prediction was changed in response
to a result, because there are none.

**Amendment 1 — 2026-12-12, after the first run on the encoded canon.** The
predictions above are NOT edited. This records what the run showed; the full
record is `report.md`, the raw output `results-run1.txt` and `results-run2.txt`.

- **P13, run 1 flagged MISS, class E (mine).** The canon declared Work bindings
  without the Work entities (`inspectCanon` rejected both), and the runner read
  the raw `statuses` map where the public `statusOf` is what a caller sees. Both
  were fixed after seeing the result and the run repeated (run 2). The data in
  run 1 already matched the prediction. Run 2 is therefore a post-hoc repair of
  my own harness, and is labelled as such.
- **P13, reason qualified.** A control (same canon, `unspecified` list emptied)
  gives the identical `UNKNOWN` for the Work and for `statusOf` of the id (the id
  has no status and no judgment in `derive`; `UNKNOWN` is `statusOf`'s default for
  any absent id, tested on an id never mentioned); only `inspectCanon`
  changes (a notice becomes an error). The prediction said the labels follow the
  `unspecified` mechanism (M6). They follow the id being undeclared; the list
  only tells the validator the gap is deliberate. Data matched, reason did not
  fully: recorded as a partial.
- **P14 falsified; my first explanation was wrong and is withdrawn.** The
  baseline is clean, so the pre-registered "BOTH at about 60%" did not occur. I
  first wrote that this shows the engine handles successive reigns. Controls
  (`probe-p14.ts`, exploratory, not pre-registered; output in
  `results-probe-p14.txt`) show it does not. On a synthetic canon the engine reads
  a fact as `FALSE` once its closing event occurs, so a true succession (windows
  [A,B], [C,D]) and a real overlap (windows [A,C], [B,D], both closed) are BOTH
  clean; only two facts still open at the end (`[A,-]`, `[B,-]`) give `BOTH`. The
  engine judges the end state; it cannot police one-at-a-time across time. L6
  stands, in a sharper form. `PRECEDES E01->E03` is in the graph (it is in the
  `PRECEDES` table that `canon.ts` builds from).
- **New anomaly seen in the P14 canon, reproduced synthetically.** In the Hamlet
  crown canon `fact/crown-claudius` is judged `TRUE/HARD` although its closing
  event E33 is `ESTABLISHED`, and it is absent from the effective facts. A
  synthetic fact [S,T] with T at the end of a REQUIRES chain of length 1 is
  `FALSE`, but `TRUE` for chains of 2, 4 and 7 while `effective=0` (`probe-p14b.ts`).
  A fact whose closing event is decided later than its opening event keeps a
  `TRUE` judgment. My hypothesis (decided values are sticky in the fixpoint) is
  NOT confirmed; I have not read the fixpoint code to the end. Class L (engine),
  reported, not fixed here.
- **P17: the pre-registered miss did not fire; one implied claim was wrong.** The
  Miss line (speaker-indexed claims surfaced on their own) held: 0 records. But the
  prediction also implied a same-cell, overlapping pair WOULD produce a record. It
  gives none, no notice either, and `subjectFact` returns the last-declared fact
  (the `validFrom` values tie at null), with no signal of the other. That implied
  claim contradicted my own G5. Recorded as limit L8.
- **P12 is weak evidence.** The only order probe in `src/` is the cut-closure
  check in `validateRewindPoint`, which sees direct `PRECEDES` edges. The match
  confirms my encoding has the two edges; it does not show the engine reasoning
  about order. There is no order-query API (searched `src/`).
- **Scoring gap.** §8 has no class for "the engine does better than I predicted"
  (P14). It is recorded as such rather than forced into E, L or Q.

