import assert from 'assert'
import { convertCases, guardValues } from './corpus'
import {
  ConvertObservation,
  GuardObservation,
  observeConvert,
  observeGuards,
} from './observe'
import fixture from './parity.fixture.json'

const recorded = fixture as unknown as {
  convert: Record<string, ConvertObservation>
  guards: Record<string, GuardObservation>
}

describe('parity with recorded behaviour', function () {
  // Zod 3 collects an issue per failing enum element; keep slow cases green.
  // eslint-disable-next-line mocha/no-setup-in-describe
  this.timeout(30000)
  describe('convert()', () => {
    // eslint-disable-next-line mocha/no-setup-in-describe
    convertCases().forEach((c) => {
      it(c.name, async () => {
        assert.ok(c.name in recorded.convert, `no recording for ${c.name}`)
        assert.deepStrictEqual(
          await observeConvert(c),
          recorded.convert[c.name],
        )
      })
    })
  })

  describe('type guards and exported schemas', () => {
    // eslint-disable-next-line mocha/no-setup-in-describe
    guardValues().forEach(({ name, value }) => {
      it(name, () => {
        assert.ok(name in recorded.guards, `no recording for ${name}`)
        assert.deepStrictEqual(observeGuards(value), recorded.guards[name])
      })
    })
  })

  it('covers every recording', () => {
    assert.deepStrictEqual(
      convertCases().map((c) => c.name),
      Object.keys(recorded.convert),
    )
    assert.deepStrictEqual(
      guardValues().map((v) => v.name),
      Object.keys(recorded.guards),
    )
  })
})
