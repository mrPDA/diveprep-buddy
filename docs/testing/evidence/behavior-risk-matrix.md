# Behavior / Risk / Test Matrix

This matrix is the traceability layer for the MVP core-flow Evidence Bundle.

| requirement_id | risk_id | behavior | source | test_oracle | evidence | mutation_or_fault |
| --- | --- | --- | --- | --- | --- | --- |
| `REQ-CTX-001` | `RISK-CHECKLIST-MERGE-001` | No checklist is generated when `diveType` is `null`. | `screen-specs.md`, `data-model.md` | `src/app/store.test.ts` -> `does not generate a checklist without a dive type`: view remains `context`, checklist remains `null`, storage is not called. | `npm run test -- src/app/store.test.ts` | Covered by store orchestration; mutation candidate: remove `if (!context.diveType) return`. |
| `REQ-CHECKLIST-001` | `RISK-CHECKLIST-MERGE-001` | `rentalGear: true` adds rental checks and persists checklist/session. | `data-model.md`, `rental-gear-handoff.md` | `src/app/store.test.ts` verifies persisted context and rental ID; `src/lib/checklist-engine.test.ts` verifies rental merge and dedupe; `src/test/content-bundle.test.ts` verifies all 10 rental IDs. | `npm run verify` | `MUT-ENGINE-RENTAL-001` in `npm run evidence:check`. |
| `REQ-CHECKLIST-002` | `RISK-PERSISTENCE-001` | Toggle and reset update checklist state; reset clears buddy-check state. | `brief.md`, `screen-specs.md` | `src/app/store.test.ts` -> `persists item toggles and resets checklist completion with buddy state`. | `npm run test -- src/app/store.test.ts` | Fault candidate: remove `buddyCheck: emptyBuddyCheck()` from reset. |
| `REQ-RENTAL-001` | `RISK-RENTAL-PROGRESS-001` | Hidden rental inspection items are excluded from visible progress/summary after explicit shop-inspected decision. | `screen-specs.md`, `src/types/index.ts` | `src/lib/checklist-display.test.ts` -> `excludes shop-inspected rental items from visible progress when hidden`. | `npm run test -- src/lib/checklist-display.test.ts` | Fault candidate: keep hidden rental items in `getVisibleChecklistItems`. |
| `REQ-BUDDY-001` | `RISK-BUDDY-FLOW-001` | Completing the same buddy step twice is idempotent; finish records `completedAt` and moves to summary. | `screen-specs.md`, `data-model.md` | `src/app/store.test.ts` -> `records buddy-check progress once and finishes into summary`. | `npm run test -- src/app/store.test.ts` | Fault candidate: always append duplicate step IDs. |
| `REQ-PERSIST-001` | `RISK-PERSISTENCE-001` | Hydrate restores locale, sunlight, older contexts without `rentalGear`, checklist completion and partial buddy progress. | `data-model.md`, `screen-specs.md` | `src/app/store.test.ts` -> `hydrates preferences, old contexts, and partial buddy sessions`. | `npm run test -- src/app/store.test.ts` | Fault candidate: remove `rentalGear: raw?.rentalGear ?? false` normalization. |
| `REQ-STORAGE-001` | `RISK-PERSISTENCE-001` | Dexie read failures return fallback, write failures do not reject, and storage errors notify app state. | `data-model.md`, PWA offline rules | `src/lib/storage/db.test.ts` verifies fallback/notify; `src/app/store.test.ts` verifies app marks `storageDegraded`. | `npm run test -- src/lib/storage/db.test.ts src/app/store.test.ts` | `FAULT-STORAGE-READ-001` in `npm run evidence:check`. |
| `REQ-SAFETY-001` | `RISK-SAFETY-COPY-001` | Shipped copy denies safety authority and avoids forbidden phrases. | `safety-copy.md`, `SECURITY.md` | `src/test/safety-copy.test.ts` checks disclaimer markers, footer markers, forbidden phrases and buddy/summary tone. | `npm run test -- src/test/safety-copy.test.ts` | `MUT-SAFETY-COPY-001` in `npm run evidence:check`. |
| `REQ-CONTENT-001` | `RISK-CONTENT-DRIFT-001` | EN/RU content bundle has PWA metadata, all templates, five buddy steps and stable rental IDs. | `content-seed/README.md`, `data-model.md` | `src/test/content-bundle.test.ts` checks metadata, templates, buddy steps, core UI sections and stable rental IDs. | `npm run test -- src/test/content-bundle.test.ts` | `MUT-ENGINE-RENTAL-001` also exercises content-to-engine integration. |

## Coverage Summary

| Risk | Status | Residual gap |
| --- | --- | --- |
| `RISK-SAFETY-COPY-001` | Covered by safety tests + mutation check | Runtime dev Content Studio overrides still require review before commit. |
| `RISK-CHECKLIST-MERGE-001` | Covered by engine/content/store tests + mutation check | No property-based generation across all context combinations yet. |
| `RISK-PERSISTENCE-001` | Covered by db/store tests + fault check | Real browser IndexedDB/offline reload still needs device QA. |
| `RISK-BUDDY-FLOW-001` | Covered by store orchestration tests | No browser-level UI step-through test without Playwright approval. |
| `RISK-RENTAL-PROGRESS-001` | Covered by documented UX contract and helper test | User comprehension still requires beta feedback. |
| `RISK-CONTENT-DRIFT-001` | Covered by bundle tests | No external diver review evidence for checklist content quality yet. |
