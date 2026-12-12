# Hamlet / Ophelia third canon — predictions, written before any encoding

**Status: frozen when committed.** Written before any canon file, any engine run
and any `src/` change. Later edits are dated amendments in §10, never in-place
changes. This is a *prediction* record, not a verification: the author of this
file will also write the encoding, so under the repo's implementer-is-not-the-
verifier rule it is evidence for a verifier, not a verdict.

**Purpose.** Both seed canons (Verrin, Ordos) were designed by this project. This
tests the engine on a story it was not built around: the Ophelia thread of
*Hamlet*, plus the court skeleton it needs. A clean pass is not the goal. The
goal is a precise list of what the engine gets right, where it disagrees with a
careful reader, and what it cannot express.

**Rules for the run.**
1. No `src/` change before the first run. Engine limits are reported, not patched.
   A later change to `src/` needs its own requirement/NCR.
2. Every `REQUIRES`/`ENABLES`/`PRECEDES`/`EXCLUDES` edge in the encoding carries a
   citation from §5 and the evidence §3 demands. No citation, no edge.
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

## 2. Engine facts these predictions rely on (and where they come from)

| # | Fact | Source |
|---|---|---|
| G1 | `REQUIRES` is the only edge that grounds an event. Same target + same `group` = conjuncts; different groups = alternative sufficient sets. | `src/derive/propagation.ts` header, "EDGE SEMANTICS" |
| G2 | `ENABLES` is soft support only; it never grounds and never refutes. | same |
| G3 | `MOTIVATES` is "narrative pressure. Zero effect on any judgment." | same; inert `case` branch in the edge loop |
| G4 | `PRECEDES` has zero effect on judgments; it feeds the ordering layer only. | same |
| G5 | `EXCLUDES` between two occurring nodes makes both `BOTH`; `INVARIANT` makes the target `BOTH`. Contradiction is localised, not propagated to dependents. | same |
| G6 | A declared event with no prerequisites is a **root**: established at baseline. An id referenced but never declared is `UNKNOWN`, never a root. Intent to leave a gap must be listed in `Canon.unspecified`. | `propagation.ts` (root handling), `src/canon/types.ts` |
| G7 | Event statuses: `UNKNOWN`, `UNSUPPORTED`, `CONTINGENT`, `ESTABLISHED`, `EXCLUDED`, `CONTRADICTORY`. Work statuses include `PRESERVED`, `ALTERED`, `IMPOSSIBLE`, `UNREACHABLE`, `UNKNOWN`. | `src/derive/lattice.ts` |
| G8 | Intervention vocabulary is closed: `negateEvent`, `forceEvent`, `setFact`, `retractFact`, `severEdge`, `addEdge`, `relocate`. | `src/timeline/types.ts` |
| G9 | A `Fact` is `(subject, predicate, object, validFrom, validTo)`. It has no holder, no "believed by", no source. Predicates are free-form. | `src/canon/types.ts` |
| G10 | Cardinality constraints are **global per `EventType`** over the effective occurrence set; there is no time scoping. | `src/canon/types.ts` (`CardinalityConstraint`) |
| G11 | Ordos expresses "one holder of the Seal" with fact-level `EXCLUDES`, and "at most one rite" with type-level `AT_MOST_ONE` over *competing alternatives*. | `src/canon/ordos.ts` |

**A working assumption withdrawn.** An earlier note assumed P-006 cardinality
would cover "only one king at a time". G10 and G11 show that is unverified and
probably wrong: cardinality counts occurrences globally and was used for mutually
exclusive *alternatives*, not successive holders. P14 below tests it.

## 3. Encoding rubric (fixed before any answer is written)

Nearly every answer turns on which edge kind a link gets. The rubric is fixed
here so the encoding cannot be tuned to the results.

| Edge | Earned only by | Never earned by |
|---|---|---|
| `REQUIRES` | text that states, or any reading logically entails, that the target **cannot occur without** the source: presence, means, instrument, an order that must exist before it is carried out. | motive, grief, fear, suspicion, diagnosis, "because" said by an interested party |
| `REQUIRES` with a distinct `group` | two **independent** routes each stated or entailed as sufficient | one route described twice |
| `ENABLES` | text says the source made the target easier or possible but not necessary | anything that is really necessity |
| `MOTIVATES` | any statement of **why a character acts or feels**: grief, revenge, jealousy, fear, inference from what was seen | — (psychological causation is `MOTIVATES` by rule, however strong it feels) |
| `PRECEDES` | order stated in the text or entailed | order inferred only from page order of a scene |
| `EXCLUDES`/`INVARIANT` | text states incompatibility | — |

**Consequence, stated up front.** Under G1 and G3 a counterfactual cannot run
through a motive. Most of the Ophelia thread is motive: her distraction, Laertes's
return, the plot, the final deaths. The primary encoding (**variant S**, strict)
will therefore propagate little through it. A pre-registered **variant L**
(liberal: motive links also written as `REQUIRES`) is run only for the cascade
predictions P09 and P10 and reported side by side. L asserts necessity the text
does not state; it exists to measure the difference, not to be believed.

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
II.1–II.2, III.1–III.4, IV.1–IV.7, V.1–V.2.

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

**Null-control events (no textual link to the thread)**

| ID | Scene | Anchor | Event |
|---|---|---|---|
| N1 | II.1 | My lord, I did intend it. | Polonius sends Reynaldo to inquire about Laertes in Paris |
| N2 | I.3 | to thine own self be true | Polonius counsels Laertes |

**Testimony anchors (not events)**

| ID | Scene | Anchor | What it supports |
|---|---|---|---|
| T-murder-confession | III.3 | A brother’s murder! | Claudius's soliloquy admits the murder |
| T-manner-queen | IV.7 | an envious sliver broke | Queen's account: accident |
| T-manner-clown | V.1 | she wilfully seeks her own salvation | clown argues deliberate |
| T-manner-coroner | V.1 | finds it Christian burial | coroner's finding as reported |
| T-manner-priest | V.1 | Her death was doubtful | priest: doubtful |
| T-distraction-cause | IV.5 | All from her father’s death | King's diagnosis |
| T-madness-feigned | III.4 | But mad in craft | Hamlet to Gertrude |
| T-madness-claimed | V.2 | I here proclaim was madness | Hamlet to Laertes |
| T-madness-queen | IV.1 | Mad as the sea and wind | Gertrude's report to the King |
| T-madness-king | III.1 | Was not like madness | the King's own reading |
| T-polonius-diagnosis | II.2 | Into the madness wherein now he raves | Polonius's diagnosis |
| T-polonius-repel | II.1 | That hath made him mad. | Polonius blames the repulse |
| T-misidentify | III.4 | Is it the King? | Hamlet's belief when he stabs |
| T-arras-queen | IV.1 | Behind the arras hearing something stir | Gertrude's account of the stabbing |
| T-staged-meeting | III.1 | Affront Ophelia | the meeting is arranged |
| T-sailors-letters | IV.6 | Let the King have the letters I have sent | letters carried by the pirates' crew |
| T-two-reasons | IV.7 | The Queen his mother | Claudius's first reason for not prosecuting |
| T-seafight-next-day | V.2 | the next day | the sea-fight follows the substitution |
| T-sea-fight | V.2 | our sea-fight | same passage |
| T-hamlet-declines | V.2 | I dare not drink yet, madam. | Hamlet postpones the cup |
| T-point-envenomed | V.2 | The point envenom’d too! | Hamlet learns the point is poisoned |
| T-venom-works | V.2 | Then, venom, to thy work. | Hamlet stabs Claudius with it |
| T-king-hurt | V.2 | I am but hurt. | Claudius after the stab |
| T-king-poison | V.2 | It is a poison temper’d by himself. | Laertes on the cup |
| T-laertes-own | V.2 | mine own treachery | Laertes dies of his own venom |
| T-dying-voice | V.2 | He has my dying voice. | Hamlet names Fortinbras |
| T-exile-before | III.3 | And he to England shall along with you. | exile decided before the killing |
| T-exile-after | IV.3 | this deed, for thine especial safety | King's stated reason after the killing |
| T-king-fears | III.3 | I like him not | the King fears Hamlet before the killing |

## 6. Predictions

Fixed shape for every prediction. **Reader** is what a careful reader can assert
from the text. **Engine-S** is the predicted output of the strict encoding.
**Class**: **C** changes, **N** no change, **O** text leaves it open, **X** not
expressible. **Miss** is what would count against the engine prediction.

Rewind point for every prediction is chosen by the encoder as the earliest anchor
whose cut excludes the intervened event, and is recorded in the run log; if the
choice alters a result, that is itself a finding.

### A. Baseline and null controls

**P00 — baseline.** *Intervention:* none.
*Reader:* the staged and corroborated events all happen.
*Engine-S:* every event E01–E37 `ESTABLISHED`; zero contradiction records; zero
constraint violations. The P14 constraint variants are separate canon variants and
are not part of this baseline.
*Miss:* any declared event not established, or any record not predicted.

**P01 — null control N1.** `negateEvent(N1)`.
*Reader:* nothing in E01–E37 changes; N1 has no textual link to them.
*Engine-S:* no status change in E01–E37. Class **N**.
*Miss:* any change in E01–E37.

**P02 — null control N2.** `negateEvent(N2)`. Same prediction as P01.
*Miss:* any change in E01–E37.

### B. The final scene: alternative routes to death

Text for the routes: Laertes anoints his point and Claudius prepares a chalice
(E23a, E23b); Gertrude dies of the cup only; Hamlet is wounded by the envenomed
point and has not drunk (T-hamlet-declines); Laertes dies of his own venom
(T-laertes-own); Claudius is stabbed with the envenomed point (E32a, T-venom-works,
T-king-hurt) **and** forced to drink the cup (E32b, T-king-poison).

**P03 — remove Gertrude's drinking.** `negateEvent(E28)`.
*Reader:* Gertrude's death has no other route in the text; the other deaths have
their own routes. **C** for E30, **N** for E31, E33, E34.
*Engine-S:* E30 `UNSUPPORTED`; E31, E33, E34 `ESTABLISHED`.
*Miss:* E30 stays established, or any of E31/E33/E34 changes.

**P04 — remove the anointed point.** `negateEvent(E23a)`.
*Reader:* Laertes's death (his own venom) and Hamlet's death via the point lose
their route. Hamlet could still drink the cup later: the text says only that he
postpones it. So Hamlet's death is **O**, Laertes's is **C**; Claudius (cup route)
and Gertrude are **N**.
*Engine-S:* E31 and E34 `UNSUPPORTED`; E30 and E33 `ESTABLISHED`.
*Pre-registered over-reading:* for E34 the engine will say `UNSUPPORTED`, which
reads stronger than the text's "open". See L5.
*Miss:* E33 or E30 changes; or E34 reported as anything other than unsupported.

**P05 — remove the chalice.** `negateEvent(E23b)`.
*Reader:* Gertrude's death has no route. Claudius's death keeps the envenomed-point
route, so it is **N**. The text does not say whether the stab or the drink killed
him; both are sufficient on the text's own terms.
*Engine-S:* E30 `UNSUPPORTED`; E33, E34, E31 `ESTABLISHED`.
*Miss:* E33 changes. That would mean the two-route encoding of E33 failed to
register as alternative support sets.

**P06 — remove both.** `negateEvent(E23a)` + `negateEvent(E23b)`.
*Reader:* with no poison on the point and none in the cup, no death in the duel has
a route in the text. Whether the duel would have stayed non-lethal the text does
not say: **O**.
*Engine-S:* E30, E31, E33, E34 all `UNSUPPORTED`.
*Miss:* E33 stays established (a phantom third route), or any death remains.

### C. Presence and the motive cascade

**P07 — remove the hiding.** `negateEvent(E16)`.
*Reader:* the stab at "a rat" needs something behind the arras (T-arras-queen).
E17 has no route. **C**.
*Engine-S:* E17 `UNSUPPORTED`.
*Miss:* E17 remains established.

**P08 — remove the killing: the headline prediction.** `negateEvent(E17)`.
*Reader:* the only diagnosis ties Ophelia's distraction to her father's death
(T-distraction-cause); Laertes's return, plot and the final deaths follow by
motive. The exile does **not** depend on the killing: it was decided before it
(T-exile-before) although the King cites the killing afterwards (T-exile-after).
*Engine-S:* **no status change except E17 itself.** Every downstream link is a
motive and is `MOTIVATES`, which is inert (G3). E18 unchanged (it rests on E15).
*Engine-L:* E21, E22, E23a, E23b, E24–E35 change; E18 unchanged.
*Prediction about the gap:* S will report far less change than a reader expects;
L will report far more than the text licenses. Neither equals the reader.
*Miss:* S changes anything beyond E17 (rubric violation or a mechanism not
documented in G1–G4).

**P09 — remove the staged meeting.** `negateEvent(E10)`.
*Reader:* the meeting is arranged (T-staged-meeting), so E11 and E12 as staged
have no route. The King's decision to exile (E13) follows what he saw, but he
fears Hamlet independently before the killing (T-king-fears), so E13 is **O**.
*Engine-S:* E11, E12 `UNSUPPORTED`; E13 unchanged (inference = `MOTIVATES`).
*Engine-L:* E13 also `UNSUPPORTED`.
*Miss:* E13 changes under S.

**P10 — remove the repulse.** `negateEvent(E08)`.
*Reader:* Polonius blames the repulse for Hamlet's state (T-polonius-repel,
T-polonius-diagnosis). That is an interested party's diagnosis, and the text
supplies another source for Hamlet's disturbance in I.5. **N** for E09 and later.
*Engine-S:* no change beyond E08. Engine and reader agree on the data, for
different reasons.
*Miss:* any other status changes under S.

### D. Order and independence

**P11 — pirates versus the substituted commission.** `negateEvent(E20)`.
*Reader:* Rosencrantz and Guildenstern still carry the substituted commission, so
their deaths in England do not depend on the pirates; the substitution came first
(T-seafight-next-day, T-sea-fight). Hamlet's return has no route in the text
without the pirates' crew (T-sailors-letters): **O**.
*Engine-S:* E37 `ESTABLISHED` (rests on E19, not E20); E36 `UNSUPPORTED`.
*Miss:* E37 changes.

**P12 — partial order.** *Query:* order among E19, E20, E24, E24r, E36.
*Reader:* E19 before E20 (text-stated); E24 before E24r (a report is of a past
event). The scene shows the letters (E36) before the Queen's report (E24r), but
that is page order only, which §3 forbids encoding. The drowning E24 and Hamlet's
landing E36 are **unordered** in the text.
*Engine-S:* E19 < E20 ordered; E24 < E24r ordered; **E24 and E36 unordered.**
*Miss:* any order reported between E24 and E36.

### E. State and exclusivity

**P13 — drowning manner via the `unspecified` mechanism.** Encode two Works,
"the Queen's account" (accident) and "the clown's account" (deliberate), the
second resting on an id listed in `unspecified`.
*Reader:* the text leaves the manner open (T-manner-priest) and the sources
disagree.
*Engine-S:* Work (Queen's account) `PRESERVED`; Work (clown's account) `UNKNOWN`;
the unspecified id `UNKNOWN`, not false.
*Miss:* the unspecified id resolves to a definite status, or the second Work is not
`UNKNOWN`.

**P14 — successive kings.** Encode `fact/crown-oldhamlet` valid until E01 and
`fact/crown-claudius` valid from E03 to E33, joined by a fact-level `EXCLUDES`
(G11), and separately a type-level `AT_MOST_ONE` over "accession" with E03 and the
pre-play accession of the old king as occurrences (G10).
*Reader:* successive reigns, no conflict.
*Engine-S:* the type-level variant reports a violation in the **baseline** (two
accessions in one world). The fact-level variant is **unknown to the author**:
either the windows are time-sliced and the baseline is clean, or they are not and
the baseline reports `BOTH`. The author guesses clean-but-unproven at 50%.
*Class:* **X** if either variant misfires, since "one at a time" then needs a
workaround.
*Miss:* the type-level variant reports no violation (the author misread G10).

### F. What the engine cannot be asked

**P15 — information.** "What if Ophelia had told Hamlet who was watching?"
(III.1, Hamlet: "Where’s your father?" Ophelia: "At home, my lord.")
*Engine-S:* **X.** Interventions are the closed set G8; facts have no holder (G9).
Any downstream change would come only from edges the encoder invents, which the
text does not give.
*Miss:* the engine derives any downstream change from an information difference
without author-authored edges. That would contradict G9.

**P16 — misidentification.** "What if the King had been behind the arras?"
(T-misidentify.)
*Engine-S:* **X** as a derivation. It can be evaluated only by authoring a
hypothetical event E17b ("Hamlet kills Claudius") that rests on a fact that is
never true, then `forceEvent(E17b)`. The result then reflects authoring, not the
text.
*Miss:* the engine offers a way to range over participants without authoring them.

**P17 — disagreement between sources.** Encode the madness claims of §4 as
claim facts.
*Engine-S:* the engine stores them. It reports a contradiction record **only** if
they are encoded as the same `(subject, predicate)` cell with overlapping windows;
speaker-indexed claims produce no record. It does not reason about which source to
trust. **X** for "whose account is right?".
*Miss:* the engine surfaces the disagreement between speaker-indexed claims on its
own.

## 7. Limitation predictions (what the first run is expected to expose)

| ID | Expected limit | Grounded in |
|---|---|---|
| L1 | No epistemic state: who knows or believes what cannot be a derived consequence | G9 |
| L2 | Motive does not propagate; most of the Ophelia cascade is invisible under S | G1, G3 |
| L3 | No notion of witness or testimony reliability: it lives in the encoder's rule | G9, §4 |
| L4 | No quantification over participants: counterfactual victims/agents must be pre-authored | G8 |
| L5 | `UNSUPPORTED` encodes lack of support, which reads stronger than the text's "open" | G6, G7 |
| L6 | One-at-a-time across time needs a workaround | G10, P14 |

**What the author expects overall.** Fewer than half of P03–P17 agree with the
reader on both the data and the reasons. The engine will do well on physical,
stage-bound necessity (P03–P07, P11, P12) and on the `unspecified` mechanism (P13),
and badly on anything that runs through a motive, a belief or a report (P08–P10,
P15–P17). If it does better than that, this document was too pessimistic and
should be read as such.

## 8. Scoring

For each prediction record: engine output, Engine-S match (yes/no), Reader match
(yes/no), and for every miss one class:

- **E — encoding error.** An edge not earned by §3, a wrong anchor, a wrong
  classification under §4. Fixed in the encoding and listed; never hidden.
- **L — engine limit.** The engine behaved as G1–G11 describe but that is not
  what a story needs. Added to §7; no `src/` change in this run.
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
- One edition, unreconciled with the early texts (§1).
- Two seed canons plus one is still three. A good result here shows the engine
  can express a thread of a real play, not that it generalises.

## 10. Amendments

*(none yet)*
