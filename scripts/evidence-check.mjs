#!/usr/bin/env node
/**
 * Evidence-Based Testing gate.
 *
 * Checks that the lightweight Test-SDD / matrix / evidence bundle exists, then
 * runs targeted mutation/fault scenarios. A scenario passes only when the
 * relevant tests fail on a realistic temporary code/content mutation.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(dirname(import.meta.url)), '..')

const requiredDocs = [
  {
    path: 'docs/testing/evidence/README.md',
    markers: ['Evidence Bundle', 'npm run evidence:check'],
  },
  {
    path: 'docs/testing/evidence/test-sdd-lite.md',
    markers: ['Test-SDD-lite', 'REQ-CTX-001', 'RISK-SAFETY-COPY-001'],
  },
  {
    path: 'docs/testing/evidence/behavior-risk-matrix.md',
    markers: ['requirement_id', 'risk_id', 'test_oracle', 'evidence'],
  },
  {
    path: 'docs/testing/evidence/mutation-fault-evidence.md',
    markers: ['MUT-ENGINE-RENTAL-001', 'FAULT-STORAGE-READ-001', 'MUT-SAFETY-COPY-001'],
  },
  {
    path: 'docs/testing/evidence/verify-report-2026-06-05.md',
    markers: ['Testing Evidence Bundle', 'Final decision', 'Residual risk'],
  },
]

const scenarios = [
  {
    id: 'MUT-ENGINE-RENTAL-001',
    description: 'Rental checklist merge is disabled',
    file: 'src/lib/checklist-engine.ts',
    find: "if (context.rentalGear) ids.push('rental')",
    replace: "if (false && context.rentalGear) ids.push('rental')",
    command: ['npm', 'run', 'test', '--', 'src/lib/checklist-engine.test.ts', 'src/test/content-bundle.test.ts'],
  },
  {
    id: 'FAULT-STORAGE-READ-001',
    description: 'IndexedDB read fallback throws instead of returning fallback',
    file: 'src/lib/storage/db.ts',
    find: `    notifyStorageError(op, error)
    return fallback`,
    replace: `    notifyStorageError(op, error)
    throw error`,
    command: ['npm', 'run', 'test', '--', 'src/lib/storage/db.test.ts'],
  },
  {
    id: 'MUT-SAFETY-COPY-001',
    description: 'Primary disclaimer no longer denies replacement of training',
    file: 'src/content/content.bundle.json',
    find: 'It does not replace dive training',
    replace: 'It replaces dive training',
    command: ['npm', 'run', 'test', '--', 'src/test/safety-copy.test.ts'],
  },
]

function fail(message) {
  console.error(`ERROR: ${message}`)
  process.exitCode = 1
}

function checkDocs() {
  console.log('== Evidence docs ==')
  for (const doc of requiredDocs) {
    const absolutePath = join(root, doc.path)
    if (!existsSync(absolutePath)) {
      fail(`Missing evidence doc: ${doc.path}`)
      continue
    }

    const content = readFileSync(absolutePath, 'utf8')
    const missing = doc.markers.filter((marker) => !content.includes(marker))
    if (missing.length > 0) {
      fail(`${doc.path} missing markers: ${missing.join(', ')}`)
      continue
    }

    console.log(`ok ${doc.path}`)
  }
}

function runCommand(command) {
  return spawnSync(command[0], command.slice(1), {
    cwd: root,
    encoding: 'utf8',
    stdio: 'pipe',
  })
}

function runMutationScenario(scenario) {
  const target = join(root, scenario.file)
  const original = readFileSync(target, 'utf8')

  if (!original.includes(scenario.find)) {
    fail(`${scenario.id}: mutation target not found in ${scenario.file}`)
    return
  }

  const mutated = original.replace(scenario.find, scenario.replace)
  writeFileSync(target, mutated)

  try {
    const result = runCommand(scenario.command)
    if (result.status === 0) {
      fail(`${scenario.id}: tests survived mutation (${scenario.description})`)
      if (result.stdout) console.error(result.stdout)
      if (result.stderr) console.error(result.stderr)
      return
    }

    console.log(`killed ${scenario.id}: ${scenario.description}`)
  } finally {
    writeFileSync(target, original)
  }
}

function runMutationChecks() {
  console.log('\n== Mutation/fault checks ==')
  for (const scenario of scenarios) {
    runMutationScenario(scenario)
  }
}

checkDocs()
runMutationChecks()

if (process.exitCode) {
  process.exit(process.exitCode)
}

console.log('\nEvidence check passed.')
