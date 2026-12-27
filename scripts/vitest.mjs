// Starts Vitest with an upper-case drive letter. VS Code on Windows can use "c:",
// which makes Vitest load twice and fail before any test runs.
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase())
const vitest = resolve(cwd, 'node_modules/vitest/vitest.mjs')

const { status, error } = spawnSync(
  process.execPath,
  [vitest, ...process.argv.slice(2)],
  { cwd, stdio: 'inherit' }
)
if (error) throw error
process.exit(status ?? 1)
