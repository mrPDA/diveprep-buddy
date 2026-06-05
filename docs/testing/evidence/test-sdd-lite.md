# Test-SDD-lite — MVP Core Flows

## Target

```yaml
target:
  name: DivePrep Buddy MVP core flows
  type: offline_first_pwa
  strictness: standard
  autonomy_level: R1/R2 agent-assisted, human review before release
```

## Source of Truth

| Source | Confidence | Applies to |
| --- | --- | --- |
| `docs/implementation/brief.md` | High | Core journey and MVP features |
| `docs/implementation/data-model.md` | High | Types, checklist merge rules, storage model |
| `docs/implementation/screen-specs.md` | High | UI flow, buddy-check sequence, rental hide semantics |
| `docs/implementation/safety-copy.md` | High | Disclaimer, footer, forbidden phrases |
| `docs/testing-policy.md` | High | Required gates and test layering |
| `agent-runs/2026-06-05-mobile-offline-qa-evidence.md` | Medium | Current automated and device-gap evidence |

Implementation-only expectations are not accepted for P0/P1 behavior without a
linked source above.

## Outcome Hypothesis

- Critical regressions in checklist generation, safety copy, local persistence,
  and buddy-check orchestration are caught before merge.
- Reviewers can see which requirements and risks each core test protects.
- Realistic mutations/faults for important flows are killed by targeted tests.

## Requirements

| requirement_id | Contract |
| --- | --- |
| `REQ-CTX-001` | A checklist is not generated until a dive type is selected. |
| `REQ-CHECKLIST-001` | Checklist generation merges base + context templates, keeps rental items when requested, and persists the session. |
| `REQ-CHECKLIST-002` | Checklist item toggles and reset update persisted session state; reset clears buddy-check progress. |
| `REQ-RENTAL-001` | Hiding rental inspection means the user already inspected rental gear; hidden rental items are excluded from visible progress/summary counts while base gear remains visible. |
| `REQ-BUDDY-001` | Buddy-check progress is idempotent and can finish into summary with `completedAt`. |
| `REQ-PERSIST-001` | Hydration restores locale, sunlight mode, old context shapes, checklist completion, and partial buddy progress. |
| `REQ-STORAGE-001` | IndexedDB read/write failures do not crash the app and mark degraded storage when surfaced to the app. |
| `REQ-SAFETY-001` | Shipped UI copy contains required disclaimers and no forbidden safety-authority claims. |
| `REQ-CONTENT-001` | Shipped content bundle has required EN/RU templates, stable rental IDs, buddy-check steps and PWA metadata. |

## Risk Profile

| risk_id | Level | Failure consequence |
| --- | --- | --- |
| `RISK-SAFETY-COPY-001` | P1 | UI implies safety authority or replaces training/dive computer. |
| `RISK-CHECKLIST-MERGE-001` | P1 | Contextual or rental checks silently disappear. |
| `RISK-PERSISTENCE-001` | P1 | User progress is lost or stale state resumes incorrectly. |
| `RISK-BUDDY-FLOW-001` | P2 | Buddy-check progress can duplicate, skip state, or fail to reach summary. |
| `RISK-RENTAL-PROGRESS-001` | P2 | Rental hide/progress semantics are misunderstood as unchecked items disappearing. |
| `RISK-CONTENT-DRIFT-001` | P2 | EN/RU bundle structure or stable IDs drift without detection. |

## Test Strategy

| Layer | Evidence |
| --- | --- |
| Unit / pure logic | `src/lib/checklist-engine.test.ts`, `src/lib/checklist-display.test.ts` |
| Store orchestration | `src/app/store.test.ts` |
| Storage boundary | `src/lib/storage/db.test.ts` |
| Content / safety | `src/test/content-bundle.test.ts`, `src/test/safety-copy.test.ts` |
| Build / PWA | `npm run build` via `npm run verify` |
| Mutation/fault | `npm run evidence:check` |
| Manual mobile/offline | `agent-runs/2026-06-05-mobile-offline-qa-evidence.md` device-only checklist |

## Gates

```bash
npm run verify
npm run test:audit
npm run evidence:check
```

## Gaps / Assumptions

- Physical iOS/Android standalone PWA offline checks are not automated.
- No Playwright E2E is introduced without explicit approval.
- This Test-SDD-lite is scoped to MVP core flows; future features should add
  their own `REQ-*`, `RISK-*`, mutation/fault rows and verify report entries.
