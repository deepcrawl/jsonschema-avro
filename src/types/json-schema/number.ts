import { z } from 'zod'

/**
 * A number in a JSON Schema keyword or value. Zod 4's `z.number()` rejects
 * `Infinity` and `-Infinity`, which zod 3 accepted; accept them so schemas
 * built in JavaScript validate and convert as before. Anything else that is
 * not a number gets the same `invalid_type` issue `z.number()` reports.
 */
export const JSONSchemaNumberSchema = z.custom<number>().check((ctx) => {
  if (typeof ctx.value !== 'number' || Number.isNaN(ctx.value)) {
    ctx.issues.push({
      code: 'invalid_type',
      expected: 'number',
      input: ctx.value,
    })
  }
})
