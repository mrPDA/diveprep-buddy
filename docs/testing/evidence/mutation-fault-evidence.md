# Mutation / Fault Evidence

Run:

```bash
npm run evidence:check
```

The command performs temporary mutations in the working tree, runs targeted
tests, expects those tests to fail, and restores each file before continuing.

## Scenarios

| id | Type | Realistic break | Expected killed by |
| --- | --- | --- | --- |
| `MUT-ENGINE-RENTAL-001` | Mutation | Disable the `rentalGear` merge rule so rental checks disappear. | `src/lib/checklist-engine.test.ts`, `src/test/content-bundle.test.ts` |
| `FAULT-STORAGE-READ-001` | Fault | IndexedDB read failure throws instead of returning fallback. | `src/lib/storage/db.test.ts` |
| `MUT-SAFETY-COPY-001` | Mutation | Primary disclaimer no longer contains `It does not replace dive training`. | `src/test/safety-copy.test.ts` |

## Evidence Procedure

1. Validate required Evidence Bundle files and markers.
2. For each mutation/fault:
   - read original file content;
   - apply a targeted realistic mutation;
   - run the targeted test command;
   - require non-zero test exit status;
   - restore original file content in `finally`.
3. Exit non-zero if any mutation survives.

## Current Expected Result

```text
MUT-ENGINE-RENTAL-001: killed
FAULT-STORAGE-READ-001: killed
MUT-SAFETY-COPY-001: killed
```

## Out of Scope

- Full mutation score across the codebase.
- Equivalent mutant classification.
- Browser/device fault injection for real offline mode.

Those are intentionally deferred until the project needs strict-mode evidence.
