# Somnium Engine

Deterministic counterfactual narrative engine for fictional canons. Answers:
**what happens to a fictional world when something in its canon changes?**

A sibling project of Kronos Engine (real-world counterfactual simulation); no
code is shared and the repositories are independent.

## Core concept

```
Canon ─► Rewind Point ─► Intervention ─► derive() ─► WorldDiff ─► optional LLM
(entities, facts,   (a cut in narrative   (typed change:     (pure,        (structural  narration
 causal edges)      time, e.g.            negateEvent,       deterministic deltas)      (a labeled
                    RP-VERRIN-001)        setFact,           function,                   view, never
                                          forceEvent)        memoized)                   the answer)
```

Unlike Kronos, there is no wall-clock tick, no RNG, no Monte Carlo statistics.
Narrative time is a partial order of events (`PRECEDES` edges); determinism is
structural, not seeded. Contradictions surface as first-class records, never
silently repaired. Design: [`docs/ARCHITECTURE-RECONNAISSANCE.md`](docs/ARCHITECTURE-RECONNAISSANCE.md).

## Status

**PoC (pre-alpha).** Seven phases, then a long experiment series on making
derivation incremental. 624 tests in 24 files pass and `tsc --noEmit` is clean.

| Phase | What it established | Verification record |
|---|---|---|
| P-001 | Ten PoC capabilities on the Verrin seed canon | APPROVE |
| P-002 | Counterfactual depth vs structural divergence (they are different questions) | APPROVE |
| P-003 | Causal semantics adversarial pass — six defects found; model rebuilt on Belnap FOUR + Kleene connectives + well-founded semantics | APPROVE |
| P-004 | Second canon (Ordos) genericity challenge — two structurally opposite canons through one engine | APPROVE |
| P-005 | Repeatable events and occurrence identity | APPROVE, with residual risk |
| P-006 | Constraint-layer cardinality (`AT_MOST_ONE` / `AT_LEAST_ONE`), [design](docs/P006-CARDINALITY.md) | APPROVE |
| P-007 | Semantic WorldDiff: the effective-world diff rather than record churn ([WorldDiff](docs/P007-WORLDDIFF.md), [convergence](docs/P007-CONVERGENCE.md)); implemented after three review remediations | **none on file** — treat as unverified |

Records are in [`qms/records/verifications/`](qms/records/verifications/). §17 and
§18 of the architecture report record what was wrong along the way, including
defects a single canon could never have exposed.

### Experiments S006–S035

[`experiments/`](experiments/) holds one folder per experiment, each with a
`REPORT.md`. Together they ask whether the derivation can be updated
incrementally, and long histories retained cheaply, without ever giving a
different answer from a full recompute. Verdicts as the reports state them:

| Verdict | Count | Experiments |
|---|---|---|
| PASS | 10 | S008, S011, S012, S024, S028, S029, S030, S032, S034, S035 |
| HOLD | 12 | S013, S015–S018, S021–S023, S026, S027, S031, S033 |
| BLOCKED | 5 | S009, S010, S019, S020, S025 |
| Promising, experimental | 1 | S014 |
| No single verdict | 1 | S007 |

S006 has its own write-up in `experiments/s006/` rather than a `REPORT.md`.

Blocked results are findings, not failures: S009 and S010 produced the
counterexamples behind
[NCR-006](qms/records/nonconformities/) and NCR-007. The latest results:

- **S034** — incremental derivation-model update is exactly equivalent to a full
  rebuild, and about 92× faster at a history of 10,000 steps.
- **S035** — an eleven-phase probe of the production boundary (ownership,
  lifecycle, serialization, stale state, determinism, failure discipline,
  observability, branch safety, regression gate).

**Not yet promoted.** The incremental executor still lives in `experiments/`;
moving it into `src/` is the planned next step ([S035 report](experiments/s035/REPORT.md)).

## Seed canons

Both are small invented canons, deliberately chosen to avoid copyright or canon ambiguity —
and deliberately structural opposites:

- **Verrin** — a cascade. One root event (a blight), deep conjunctive `REQUIRES` chains,
  a character whose location flips at a single displacement event.
- **Ordos** — a contest. A *fact* (who holds the Seal of office) gating events, `EXCLUDES`
  between facts, alternative sufficient causes as the central mechanism, a load-bearing
  unknown (a parentage the canon never settles), a partial temporal order.

Only these two (plus an adversarial test fixture) exist. How well the model
expresses a real story is untested.

## How to run

```sh
npm install        # install dependencies
npm run check      # typecheck (tsc --noEmit)
npm test           # run the vitest suite (624 tests)
npm run dev        # start the CLI (tsx src/cli/main.ts); try: npm run dev -- --help
```

An experiment probe runs on its own, for example `npx tsx experiments/s035/probe.ts`
(about 15 seconds).

## Studio

[`studio/`](studio/) is a React + Vite front end that runs the engine in a Web
Worker: canon explorer, timeline, intervention composer, diff and causal-evidence
views. Its `somnium-core` alias points at `../src`. Its design documents are in
the same folder.

```sh
cd studio && npm install && npm run dev
```

Its 5 unit tests pass under `npm test`. The two `smoke-*.spec.ts` files are
Playwright specs that vitest picks up by mistake and fails; run them with
Playwright instead.

## Governance

- `HANDOFF.md` — inter-agent handoff ledger (pending/active/completed).
- `qms/trace-matrix.json` — requirement-to-verification trace.
- `qms/records/` — requirement, verification and nonconformity records, including
  the documentation-claim recurrences (ncr-001 … ncr-004) and their preventive actions.
- `self-harness/constitution.md` — agent conduct rules for this repo.
- `scripts/verify-facts.ts` — CI facts gate; wired into `.github/workflows/ci.yml`.
- `.github/workflows/verify-change.yml` — acceptance gate for pull requests: a
  policy check, verification of evidence bound to the exact PR base and head, and
  independent human approval. Setup requirements are in the workflow's header
  comments; the privilege-separation design is in
  [`docs/PRIVILEGE-SEPARATION.md`](docs/PRIVILEGE-SEPARATION.md).

## License

[Apache License 2.0](LICENSE).
