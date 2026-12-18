/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  convert,
  isArray,
  isComplex,
  isJSONSchemaEnum,
  JSONSchema4Schema,
  JSONSchema6Schema,
  JSONSchema7Schema,
  JSONSchemaArraySchema,
  JSONSchemaComplexSchema,
  JSONSchemaEnumSchema,
  JSONSchemaSchema,
  JSONSchemaTypedSchema,
} from '../../../src'
import { ConvertCase } from './corpus'

/** Issues kept per failed parse; the total count is recorded separately. */
const MAX_ISSUES = 10

export const exportedSchemas: Record<
  string,
  { safeParse: (value: unknown) => any }
> = {
  JSONSchema4Schema,
  JSONSchema6Schema,
  JSONSchema7Schema,
  JSONSchemaSchema,
  JSONSchemaArraySchema,
  JSONSchemaComplexSchema,
  JSONSchemaTypedSchema,
  JSONSchemaEnumSchema,
}

/** JSON-safe encoding that keeps the values JSON would lose. */
export const encode = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value, function (this: any, key, v: unknown) {
      const raw = this[key]
      if (raw instanceof Date) {
        return { $date: raw.toISOString() }
      }
      if (typeof v === 'number' && !Number.isFinite(v)) {
        return { $number: String(v) }
      }
      return v
    }) ?? 'null',
  )

export interface ConvertObservation {
  output?: unknown
  error?: { name: string; message: string }
}

export async function observeConvert(
  c: ConvertCase,
): Promise<ConvertObservation> {
  try {
    const output = await convert(c.input, {
      deReferenceJsonSchema: c.deReference === true,
    })
    return { output: encode(output) }
  } catch (err) {
    const e = err as Error
    return { error: { name: e.name, message: e.message } }
  }
}

export interface IssueObservation {
  code: string
  path: (string | number)[]
  message: string
}

export interface ParseObservation {
  success: boolean
  data?: unknown
  issueCount?: number
  issues?: IssueObservation[]
}

export interface GuardObservation {
  isArray: boolean
  isComplex: boolean
  isJSONSchemaEnum: boolean
  /** Distinct parsed outputs, referenced by index from `parse[*].data`. */
  data: unknown[]
  parse: Record<string, ParseObservation>
}

export function observeParse(
  schema: { safeParse: (value: unknown) => any },
  value: unknown,
): ParseObservation {
  const result = schema.safeParse(value)
  if (result.success) {
    return { success: true, data: encode(result.data) }
  }
  const issues: any[] = result.error.issues
  return {
    success: false,
    issueCount: issues.length,
    issues: issues.slice(0, MAX_ISSUES).map((issue) => ({
      code: issue.code,
      path: issue.path.map((p: PropertyKey) =>
        typeof p === 'symbol' ? p.toString() : p,
      ),
      message: issue.message,
    })),
  }
}

export function observeGuards(value: unknown): GuardObservation {
  const data: unknown[] = []
  const seen: string[] = []
  const parse = Object.fromEntries(
    Object.entries(exportedSchemas).map(([name, schema]) => {
      const observation = observeParse(schema, value)
      if (!observation.success) {
        return [name, observation]
      }
      const key = JSON.stringify(observation.data)
      if (!seen.includes(key)) {
        seen.push(key)
        data.push(observation.data)
      }
      return [name, { ...observation, data: seen.indexOf(key) }]
    }),
  )
  return {
    isArray: isArray(value),
    isComplex: isComplex(value),
    isJSONSchemaEnum: isJSONSchemaEnum(value),
    data,
    parse,
  }
}
