# Evidence Bundle — MVP Core Flows

This folder is the lightweight Evidence-Based Testing layer for DivePrep Buddy.
It turns the existing lean test suite into an auditable chain:

```text
requirement -> risk -> behavior model -> test oracle -> mutation/fault evidence -> verify report
```

## Scope

Pilot target: MVP preparation flow and safety-adjacent behavior.

- Context -> checklist generation
- Checklist progress / reset / rental inspection behavior
- Buddy-check progress and summary transition
- Local persistence and degraded storage behavior
- Safety copy and shipped content bundle invariants

## Files

| File | Purpose |
| --- | --- |
| `test-sdd-lite.md` | Test-SDD-lite contract: sources of truth, invariants, risks, gates |
| `behavior-risk-matrix.md` | Traceability matrix from `REQ-*` / `RISK-*` to tests, oracles and evidence |
| `mutation-fault-evidence.md` | Realistic mutation/fault scenarios and how they are verified |
| `verify-report-2026-06-05.md` | Persisted Testing Evidence Bundle for the current implementation |

## Commands

```bash
npm run verify
npm run test:audit
npm run evidence:check
```

`npm run evidence:check` validates that this Evidence Bundle exists and then
runs targeted mutation/fault checks. It temporarily mutates files, expects the
relevant tests to fail, and restores the original files before exiting.

## Strictness

This is a **standard-mode** evidence bundle, not a certification claim. It does
not prove absence of all defects and does not replace physical mobile/offline QA
on iOS and Android devices.
