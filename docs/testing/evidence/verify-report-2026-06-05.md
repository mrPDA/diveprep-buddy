# Testing Evidence Bundle — 2026-06-05

## Target

```yaml
target:
  name: DivePrep Buddy MVP core flows
  change_id: evidence-followup-2026-06-05
  strictness: standard
```

## Source Confidence

| Source | Status |
| --- | --- |
| Product / feature requirements | Present: `docs/implementation/brief.md`, `docs/implementation/screen-specs.md` |
| Data / behavior contract | Present: `docs/implementation/data-model.md` |
| Safety-copy contract | Present: `docs/implementation/safety-copy.md`, `SECURITY.md` |
| Testing policy | Present: `docs/testing-policy.md` |
| Implementation-only expectations | None accepted for P1/P2 rows without source docs |

## Coverage

| Artifact | Status |
| --- | --- |
| Test-SDD-lite | `docs/testing/evidence/test-sdd-lite.md` |
| Behavior/risk/test matrix | `docs/testing/evidence/behavior-risk-matrix.md` |
| Mutation/fault evidence plan | `docs/testing/evidence/mutation-fault-evidence.md` |
| Fresh QA evidence note | `agent-runs/2026-06-05-mobile-offline-qa-evidence.md` |

## Test Results

| Gate | Command | Result |
| --- | --- | --- |
| Lint + tests + build | `npm run verify` | Pass |
| Test hygiene | `npm run test:audit` | Pass |
| Evidence docs + mutation/fault | `npm run evidence:check` | Pass |

Latest local verify before this bundle:

```text
Vitest: 11 files, 77 tests passed
Build: TypeScript/Vite/PWA generation passed
Test audit: 11 files, 69 counted blocks, soft budget 70, no warnings
Evidence check: required docs present; 3 mutation/fault scenarios killed
```

## Mutation / Fault Results

| id | Required result | Evidence command |
| --- | --- | --- |
| `MUT-ENGINE-RENTAL-001` | killed | `npm run evidence:check` |
| `FAULT-STORAGE-READ-001` | killed | `npm run evidence:check` |
| `MUT-SAFETY-COPY-001` | killed | `npm run evidence:check` |

## Gates

| Gate | Status |
| --- | --- |
| Quality | `npm run verify` must pass |
| Hygiene | `npm run test:audit` must pass; blocking in CI |
| Evidence | `npm run evidence:check` must pass for this evidence bundle |
| HITL | Human review required before release / merge |

## Human Decisions

| Decision | Status |
| --- | --- |
| Rental hide/progress semantics documented as explicit user decision | Accepted in n4l and `screen-specs.md` |
| No Playwright E2E without approval | Preserved per `docs/testing-policy.md` |
| Mobile/offline physical QA not claimed by agent | Recorded as residual device-only work |

## Residual risk

- Physical iOS Safari / Android Chrome standalone PWA offline checks still need real-device execution.
- Mutation/fault coverage is targeted, not a full mutation score.
- Product outcome evidence is not yet proven with diver beta feedback.
- Test budget is close to soft limit after adding store orchestration tests.

## Final decision

Status: accepted for MVP standard-mode evidence.

Confidence: medium-high for automated core-flow regressions; medium for mobile/offline behavior until device QA is recorded.
