# Hamlet / Ophelia: first run on the encoded canon (2026-12-12)

Predictions: `predictions.md` (frozen at `9e77417`, pushed before encoding).
Encoding: `canon.ts` (edges from the same tables as `graph-consequences.ts`).
Raw output: `results-run1.txt`, `results-run2.txt`, `results-probe-p14.txt`. Regenerate with
`npx tsx experiments/hamlet-ophelia/run.ts`.

## What the checks do and do not show

- `check-fidelity.ts`: the 51 edges of the encoded canon equal the 51 declared in
  section 5b of the document. It fails (exit 1) on a wrong or extra edge.
- The expected sets in `run.ts` are hand-typed after the freeze; the engine output
  they are compared with is identical to the frozen `graph-consequences.ts` output
  (76 lines, `diff` empty). `run.ts` exits 1 on any exact-set miss (control: a deliberately wrong P04
  expectation gave exit 1).
- **Engine-S is the closure of a graph I declared.** A match shows the encoding
  was faithful to that graph and the engine computed it as expected. It does not
  show the graph fits the play. The comparison with a reader is the open part.
- The author of the predictions, the encoding and this report is the same model.
  No outside reader has yet scored the Reader column.

## Result table (Engine-S, exact sets)

| P | Query | Result |
|---|---|---|
| P00 | baseline | 45/45 `ESTABLISHED`, 0 contradictions, 0 violations: match |
| P01, P02 | negate N1 / N2 (controls) | only the negated event changes: match |
| P03 | negate E28 | E30 `UNSUPPORTED`: match |
| P04 | negate E23a | E31, E34 `UNSUPPORTED`: match |
| P05 | negate E23b | E30 `UNSUPPORTED`: match |
| P06 | negate E23a+E23b | E30, E31, E33, E34 `UNSUPPORTED`: match |
| P07 | negate E16 | E17 `UNSUPPORTED`: match |
| **P08** | **negate E17 (Polonius killed)** | **nothing else changes (S): match.** L: 25 events change, including E18 which the text contradicts |
| P09 | negate E10 | S: E11, E12. L: 21 events: match |
| P10 | negate E08 | nothing else changes: match |
| P11 | negate E20 (pirates) | with SSR 13 events (E26-E34, E36, E38, E39); without SSR only E36: match |
| rewind point | anchor E01 | P03, P08, P11 identical with and without: match |
| P12 | order | match, but weak (see amendment) |
| P13 | drowning manner | run 1 MISS (class E, mine); run 2 data match, reason qualified |
| P14 | successive kings | pre-registered `BOTH` did not occur (baseline clean) but this is NOT the engine handling succession: controls show a closed-window overlap is also clean (L6 stands) |
| P15, P16 | information, misidentification | not expressible (by inspection, not run) |
| P17 | disagreement | pre-registered miss did not fire (speaker-indexed claims: 0 records); but same-cell overlapping facts also give no record, contrary to what the prediction implied |

## What this says about the user's example question

"What if Hamlet had not killed Polonius?" Under the strict rule the engine shows
no downstream change at all. That is the honest reading of the text as I encoded
it: the only links stated as necessity are means (the arras, the poisoned point,
the cup); Ophelia's madness, Laertes's return and the plot are motive, and
`MOTIVATES` is inert. The liberal variant (motive as `REQUIRES`) over-corrects:
it also removes the exile, which the text says was decided before the killing.
Neither variant matches what a careful reader would say. This is the central
finding, and it is a limit of the edge vocabulary more than of the text.

## Scoring under section 8 of the document

Reader-match is **not scored**: no one but me has read the text against these
predictions, and I will not mark my own homework. That column is empty on purpose.

| P | Engine-S match | Class of any miss |
|---|---|---|
| P00-P11, rewind point | yes, exact | none |
| P12 | yes, weak (encoding's own edges) | none |
| P13 | run 1 no; run 2 data yes, reason partly | E (canon and harness, mine); reason: L |
| P14 | no (pre-registered `BOTH` absent) | L6 sharper, plus new L9; the "engine does better" reading was wrong and is withdrawn |
| P17 | miss line held; implied same-cell record absent | L8 (and the prediction contradicted my G5) |
| P15, P16 | not run (not expressible) | X as predicted |

Expected tally (document section 6) against the run: match 6 predicted. Engine-S
exact matches are P03, P05, P07, P10 (and P12, P13 with the qualifications above).
The partial and diverge rows (P04, P06, P08, P09, P11) compare Engine-S with the
**Reader**, which is unscored, so the tally cannot yet be checked. Not-expressible
(P15, P16, P17) holds as predicted for P15, P16; P17 is a mixed result, and P14 did
not come out as the document said it would (BOTH absent).

## Engine limits observed

- L8 (new): two same-cell facts with overlapping windows produce no contradiction,
  no notice, and `subjectFact` returns the later one silently.
- L9 (new, reproduced synthetically): a fact whose closing event is decided later
  than its opening event stays judged `TRUE` although its window has closed and it
  is not in the effective facts (`results-probe-p14.txt`). Cause not confirmed.
- L6 (sharper): fact-level `EXCLUDES` cannot distinguish a succession from a
  historical overlap; both are clean. It fires only for facts still open at the end.
- `derive` computes Work statuses even when `inspectCanon` reports errors for the
  same bindings (run 1). Validation is advisory, not enforced.
- `unspecified` affects only the validator. In `derive` an undeclared id has no
  status and no judgment; the Work containing it is `UNKNOWN` either way (P13
  control), and `UNKNOWN` for the id is `statusOf`'s default for any absent id.
- Anchoring at E01 (rewind point) changed nothing in the three cases tried.
- One `ssr` edge removes the whole duel under P11. Whether that is right depends
  on a reading of the text (sole stated route), not on the engine.

## Not done

- No second-reader audit of the encoding or of the Reader column.
- The Reader column is not scored by anyone but me.
- Nothing run on Kaggle: all of it takes seconds locally.
