/**
 * Records `parity.fixture.json` from the current code: `npm run parity:record`.
 * Only re-record when a behaviour change is intended, and review the diff.
 */

import { writeFileSync } from 'fs'
import { join } from 'path'
import { convertCases, guardValues } from './corpus'
import { observeConvert, observeGuards } from './observe'

async function record(): Promise<void> {
  const convert: Record<string, unknown> = {}
  for (const c of convertCases()) {
    convert[c.name] = await observeConvert(c)
  }
  const guards: Record<string, unknown> = {}
  for (const { name, value } of guardValues()) {
    guards[name] = observeGuards(value)
  }
  const file = join(__dirname, 'parity.fixture.json')
  writeFileSync(file, `${JSON.stringify({ convert, guards }, null, 2)}\n`)
  console.log(
    `Recorded ${Object.keys(convert).length} conversions and ${
      Object.keys(guards).length
    } guard values to ${file}`,
  )
}

record().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
