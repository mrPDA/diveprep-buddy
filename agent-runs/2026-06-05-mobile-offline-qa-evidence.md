# Mobile / Offline QA Evidence — 2026-06-05

**Scope:** Evidence-based testing follow-up for DivePrep Buddy MVP.
**Environment available in this session:** local macOS agent environment, Vitest, Vite production build.
**Physical devices:** not available to the agent in this session.
**Verdict:** automated and local build gates pass; physical iOS/Android offline QA remains required before claiming mobile/offline sign-off.

---

## Fresh Automated Evidence

| Check | Command | Result |
| --- | --- | --- |
| Full gate | `npm run verify` | Pass |
| Lint | included in `npm run verify` | Pass |
| Vitest | included in `npm run verify` | 11 files, 77 tests passed |
| TypeScript + Vite build | included in `npm run verify` | Pass |
| PWA generation | included in `npm run build` | 12 precache entries, service worker generated |
| Test hygiene | `npm run test:audit` | Pass; 11 files, 69 counted blocks, soft budget 70 |

## New Evidence Added This Run

| Risk / behavior | Evidence | Status |
| --- | --- | --- |
| Store does not generate checklist without dive type | `src/app/store.test.ts` | Automated |
| Context-specific checklist generation persists session | `src/app/store.test.ts` | Automated |
| Item toggle and reset persist expected state | `src/app/store.test.ts` | Automated |
| Buddy-check progress is idempotent and can finish to summary | `src/app/store.test.ts` | Automated |
| Hydrate restores locale, theme, old context shape, checklist and buddy progress | `src/app/store.test.ts` | Automated |
| IndexedDB failure bridge marks storage as degraded | `src/app/store.test.ts` | Automated |
| Rental hide/progress semantics | `docs/implementation/screen-specs.md`, `src/types/index.ts`, `src/lib/checklist-display.test.ts` | Documented + automated helper check |

## P0 Mobile / Offline Matrix

| # | Scenario | Current evidence | Status |
| --- | --- | --- | --- |
| 1 | Context -> checklist generates expected items | Engine + store tests, bundle tests | Pass automated |
| 2 | Mark items -> progress complete | Store toggle persistence + display helper tests | Partial automated; needs device tap pass |
| 3 | Reset clears completion state | Store reset test | Pass automated |
| 4 | Buddy-check completes all steps in order | Store finish/idempotency test; bundle checks five steps | Partial automated; needs UI step-through pass |
| 5 | Reload -> state restored | Store hydrate test | Pass automated for store; needs browser reload pass |
| 6 | Offline after first successful load | Vite PWA build generated service worker/precache | Build evidence only; needs airplane-mode device pass |
| 7 | Disclaimer visible on first use | Safety-copy tests + app shell behavior from existing implementation | Partial automated; needs first-run UI smoke |

## Device-Only Checks Still Required

These were not executed by the agent because they require physical devices or a real installed PWA environment:

- iOS Safari tab: first load, disclaimer, context -> checklist, reload restore.
- iOS standalone PWA: Add to Home Screen, offline reload after first load, safe-area/home-indicator check.
- Android Chrome tab: context -> checklist -> buddy-check -> summary, storage restore after reload.
- Android installed PWA: airplane mode reload, service worker cache behavior, back gesture / viewport check.

## Residual Risk

The current code evidence is stronger than the previous 2026-05-24 QA note, especially for `src/app/store.ts` orchestration. It still does not prove real-device PWA offline behavior. Do not mark mobile/offline QA complete until the four device/mode checks above are run and recorded.
