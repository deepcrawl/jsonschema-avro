/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Inputs for the parity test: every converted Avro schema, thrown error, type
 * guard result and exported-schema parse result is recorded against these and
 * replayed by `parity.test.ts`, so a change of validation library (or of
 * anything else) that alters observable behaviour turns the test red.
 *
 * Regenerate the fixture with `npm run parity:record` only when a behaviour
 * change is intended.
 */

import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'

export interface ConvertCase {
  name: string
  input: any
  deReference?: boolean
}

const sampleDir = join(__dirname, '..', 'samples')

const sampleCases = (): ConvertCase[] =>
  readdirSync(sampleDir)
    .sort()
    .flatMap((dir) => {
      const input = JSON.parse(
        readFileSync(join(sampleDir, dir, 'input.json'), 'utf-8'),
      )
      return [
        { name: `sample/${dir}`, input },
        { name: `sample/${dir}/dereferenced`, input, deReference: true },
      ]
    })

const nest = (depth: number, leaf: any): any =>
  depth === 0
    ? leaf
    : { type: 'object', properties: { [`n${depth}`]: nest(depth - 1, leaf) } }

// A factory, so each run gets fresh inputs: dereferencing mutates its input.
const edgeCases = (): ConvertCase[] => [
  // Missing or degenerate input
  { name: 'input/undefined', input: undefined },
  { name: 'input/null', input: null },
  { name: 'input/empty-object', input: {} },
  { name: 'input/empty-string', input: '' },
  { name: 'input/string', input: 'not a schema' },
  { name: 'input/number', input: 42 },
  { name: 'input/true', input: true },
  { name: 'input/array', input: [] },
  { name: 'input/object-no-type', input: { properties: { a: {} } } },

  // Unknown keys
  {
    name: 'unknown-keys/root-and-nested',
    input: {
      type: 'object',
      'x-root': { deep: [1, 2, 3] },
      properties: {
        a: { type: 'string', 'x-prop': true },
        b: {
          type: 'object',
          'x-nested': 'yes',
          properties: { c: { type: 'integer', unknownKeyword: 1 } },
        },
      },
    },
  },

  // Invalid types
  {
    name: 'type/invalid-name',
    input: { type: 'object', properties: { a: { type: 'foo' } } },
  },
  {
    name: 'type/invalid-in-array',
    input: { type: 'object', properties: { a: { type: ['string', 'foo'] } } },
  },
  {
    name: 'type/number-instead-of-string',
    input: { type: 'object', properties: { a: { type: 5 } } },
  },
  {
    name: 'type/any',
    input: { type: 'object', properties: { a: { type: 'any' } } },
  },
  {
    name: 'type/missing',
    input: { type: 'object', properties: { a: { description: 'untyped' } } },
  },
  {
    name: 'type/empty-string',
    input: { type: 'object', properties: { a: { type: '' } } },
  },
  {
    name: 'type/empty-array',
    input: { type: 'object', properties: { a: { type: [] } } },
  },
  {
    name: 'type/all-primitives',
    input: {
      type: 'object',
      required: ['s', 'n', 'i', 'b', 'z'],
      properties: {
        s: { type: 'string' },
        n: { type: 'number' },
        i: { type: 'integer' },
        b: { type: 'boolean' },
        z: { type: 'null' },
        os: { type: 'string' },
        on: { type: 'number' },
        oz: { type: 'null' },
      },
    },
  },
  {
    name: 'type/root-not-object',
    input: { type: 'string', description: 'root string' },
  },
  {
    name: 'type/root-invalid',
    input: { type: 'foo', properties: { a: { type: 'string' } } },
  },

  // Nullable
  {
    name: 'nullable/variants',
    input: {
      type: 'object',
      required: ['a', 'b', 'c', 'd', 'e'],
      properties: {
        a: { type: ['string', 'null'] },
        b: { type: ['null', 'string'] },
        c: { type: ['null'] },
        d: { type: ['string', 'null'], default: 'x' },
        e: { type: ['string', 'integer', 'null'] },
        f: { type: ['string', 'null'] },
        g: { type: ['string', 'integer'] },
      },
    },
  },

  // Defaults
  {
    name: 'default/valid-values',
    input: {
      type: 'object',
      required: ['s', 'n', 'b', 'z'],
      properties: {
        s: { type: 'string', default: 'hello' },
        n: { type: 'number', default: 1.5 },
        b: { type: 'boolean', default: false },
        z: { type: ['string', 'null'], default: null },
        o: {
          type: 'object',
          default: { k: 'string' },
          properties: { k: { type: 'string' } },
        },
        a: { type: 'array', items: { type: 'string' }, default: ['string'] },
        e: { enum: ['A', 'B'], default: 'A' },
      },
    },
  },
  {
    name: 'default/non-type-name-object',
    input: {
      type: 'object',
      properties: {
        o: {
          type: 'object',
          default: { k: 1 },
          properties: { k: { type: 'integer' } },
        },
      },
    },
  },
  {
    name: 'default/non-type-name-array',
    input: {
      type: 'object',
      properties: {
        a: { type: 'array', items: { type: 'integer' }, default: [1, 2] },
      },
    },
  },
  {
    name: 'default/on-root',
    input: { type: 'object', default: {}, properties: {} },
  },

  // Required
  {
    name: 'required/boolean-v4',
    input: {
      type: 'object',
      required: true,
      properties: { a: { type: 'string', required: true } },
    },
  },
  {
    name: 'required/not-array',
    input: {
      type: 'object',
      required: 'a',
      properties: { a: { type: 'string' } },
    },
  },
  {
    name: 'required/unknown-property',
    input: {
      type: 'object',
      required: ['missing'],
      properties: { a: { type: 'string' } },
    },
  },

  // Enums
  {
    name: 'enum/symbols',
    input: {
      type: 'object',
      required: ['a'],
      properties: { a: { enum: ['A', 'b_2', '_c'] }, o: { enum: ['X', 'Y'] } },
    },
  },
  {
    name: 'enum/with-type',
    input: {
      type: 'object',
      properties: { a: { type: 'string', enum: ['A', 'B'] } },
    },
  },
  {
    name: 'enum/invalid-symbols',
    input: {
      type: 'object',
      required: ['a'],
      properties: { a: { enum: ['has space', '1leading', 'ok'] } },
    },
  },
  {
    name: 'enum/mixed-values',
    input: {
      type: 'object',
      required: ['a'],
      properties: { a: { enum: [1, 'a', null, true] } },
    },
  },
  {
    name: 'enum/null-only',
    input: {
      type: 'object',
      required: ['a'],
      properties: { a: { enum: [null] } },
    },
  },
  {
    name: 'enum/null-and-symbols',
    input: {
      type: 'object',
      required: ['a'],
      properties: { a: { enum: ['A', null] } },
    },
  },
  {
    name: 'enum/empty',
    input: { type: 'object', properties: { a: { enum: [] } } },
  },
  {
    name: 'enum/record-of-type-names',
    input: {
      type: 'object',
      properties: { a: { enum: [{ k: 'string' }] } },
    },
  },
  {
    name: 'enum/record-of-other-values',
    input: {
      type: 'object',
      properties: { a: { type: 'string', enum: [{ k: 1 }] } },
    },
  },
  {
    name: 'enum/array-of-type-names',
    input: {
      type: 'object',
      properties: { a: { enum: [['string', 'null']] } },
    },
  },
  {
    name: 'enum/not-an-array',
    input: {
      type: 'object',
      properties: { a: { type: 'string', enum: 'A' } },
    },
  },
  {
    name: 'enum/many-invalid-elements',
    input: {
      type: 'object',
      properties: {
        a: {
          type: 'string',
          enum: Array.from({ length: 200 }, (_, i) => ({ [`k${i}`]: i })),
        },
      },
    },
  },
  {
    name: 'enum/default',
    input: {
      type: 'object',
      properties: { a: { enum: ['A', 'B'], default: 'B' } },
    },
  },

  // Arrays
  {
    name: 'array/items-boolean',
    input: {
      type: 'object',
      properties: {
        t: { type: 'array', items: true },
        f: { type: 'array', items: false },
      },
    },
  },
  {
    name: 'array/items-tuple',
    input: {
      type: 'object',
      properties: {
        a: { type: 'array', items: [{ type: 'string' }, { type: 'integer' }] },
      },
    },
  },
  {
    name: 'array/items-tuple-with-boolean',
    input: {
      type: 'object',
      properties: { a: { type: 'array', items: [{ type: 'string' }, true] } },
    },
  },
  {
    name: 'array/items-untyped',
    input: {
      type: 'object',
      properties: { a: { type: 'array', items: { description: 'untyped' } } },
    },
  },
  {
    name: 'array/items-invalid-type',
    input: {
      type: 'object',
      properties: { a: { type: 'array', items: { type: 'foo' } } },
    },
  },
  {
    name: 'array/items-nullable',
    input: {
      type: 'object',
      required: ['a'],
      properties: {
        a: { type: 'array', items: { type: ['string', 'null'] } },
      },
    },
  },
  {
    name: 'array/nested-deep',
    input: {
      type: 'object',
      required: ['a'],
      properties: {
        a: {
          type: 'array',
          description: 'outer',
          items: {
            type: 'array',
            items: {
              type: 'array',
              items: {
                type: 'object',
                required: ['e'],
                properties: {
                  e: { enum: ['X', 'Y'] },
                  n: { type: ['integer', 'null'] },
                },
              },
            },
          },
        },
      },
    },
  },
  {
    name: 'array/items-enum-mixed',
    input: {
      type: 'object',
      properties: { a: { type: 'array', items: { enum: ['A', 1] } } },
    },
  },
  {
    name: 'array/root-with-description',
    input: {
      type: 'array',
      description: 'root array',
      items: { type: 'object', properties: { a: { type: 'string' } } },
    },
  },
  {
    name: 'array/root-items-enum',
    input: { type: 'array', items: { enum: ['A', 'B'] } },
  },
  {
    name: 'array/root-items-array',
    input: {
      type: 'array',
      items: { type: 'array', items: { type: 'string' } },
    },
  },
  {
    name: 'array/root-no-items',
    input: { type: 'array' },
  },
  {
    name: 'array/type-array-including-array',
    input: {
      type: 'object',
      properties: { a: { type: ['array', 'null'], items: { type: 'string' } } },
    },
  },
  {
    name: 'array/nested-items-boolean-elsewhere',
    input: {
      type: 'object',
      properties: {
        a: {
          type: 'array',
          items: { type: 'object', $id: 'x', properties: {} },
          properties: { x: { items: true } },
        },
      },
    },
  },

  // Objects
  {
    name: 'object/no-properties',
    input: { type: 'object', properties: { a: { type: 'object' } } },
  },
  {
    name: 'object/empty-properties',
    input: {
      type: 'object',
      properties: { a: { type: 'object', properties: {} } },
    },
  },
  {
    name: 'object/boolean-property-schemas',
    input: { type: 'object', properties: { t: true, f: false } },
  },
  {
    name: 'object/null-property-schema',
    input: { type: 'object', properties: { a: null } },
  },
  {
    name: 'object/properties-null',
    input: { type: 'object', properties: null },
  },
  {
    name: 'object/properties-array',
    input: { type: 'object', properties: [{ type: 'string' }] },
  },
  {
    name: 'object/nested-20-levels',
    input: nest(20, { type: 'string' }),
  },
  {
    name: 'object/property-names-with-punctuation',
    input: {
      type: 'object',
      properties: {
        'a-b': { type: 'object', properties: { 'c.d': { enum: ['X'] } } },
      },
    },
  },
  {
    name: 'object/additional-and-pattern-properties',
    input: {
      type: 'object',
      additionalProperties: { type: 'string' },
      patternProperties: { '^x': { type: 'integer' } },
      properties: { a: { type: 'string' } },
    },
  },
  {
    name: 'object/composition-keywords',
    input: {
      type: 'object',
      properties: {
        a: { allOf: [{ type: 'string' }] },
        b: { anyOf: [{ type: 'string' }, { type: 'null' }] },
        c: { oneOf: [{ type: 'integer' }] },
        d: { not: { type: 'string' }, type: 'string' },
        e: { if: { type: 'string' }, then: true, else: false, type: 'string' },
        f: { const: 'x', type: 'string' },
      },
    },
  },
  {
    name: 'object/invalid-keyword-values',
    input: {
      type: 'object',
      properties: {
        a: { type: 'object', propertyNames: 123, properties: {} },
        b: { type: 'object', if: 123, properties: {} },
        c: { type: 'object', minimum: 'x', properties: {} },
        d: { type: 'object', title: 5, properties: {} },
      },
    },
  },

  // Non-JSON JavaScript values
  {
    name: 'js/infinite-number-keyword',
    input: {
      type: 'object',
      properties: {
        a: { type: 'object', maximum: Infinity, properties: {} },
        b: { type: 'integer', minimum: -Infinity },
      },
    },
  },
  {
    name: 'js/nan-number-keyword',
    input: {
      type: 'object',
      properties: { a: { type: 'object', maximum: NaN, properties: {} } },
    },
  },
  {
    name: 'js/date-property-schema',
    input: { type: 'object', properties: { a: new Date(0) } },
  },
  {
    name: 'js/class-instance-property-schema',
    input: {
      type: 'object',
      properties: {
        a: Object.assign(Object.create({ inherited: 1 }), {
          type: 'object',
          properties: { b: { type: 'string' } },
        }),
      },
    },
  },
  {
    name: 'js/undefined-keyword-values',
    input: {
      type: 'object',
      description: undefined,
      properties: {
        a: { type: 'string', default: undefined, description: undefined },
      },
    },
  },

  // IDs and namespaces
  {
    name: 'id/v4-id',
    input: {
      id: 'http://example.com/schemas/thing.json',
      type: 'object',
      properties: { a: { type: 'string' } },
    },
  },
  {
    name: 'id/v6-dollar-id-with-dashes',
    input: {
      $id: 'https://my-host.example.com/a-b/c.d/thing-name.json',
      $schema: 'http://json-schema.org/draft-07/schema#',
      type: 'object',
      description: 'with namespace',
      properties: { a: { type: 'string' } },
    },
  },
  {
    name: 'id/relative',
    input: { $id: 'thing', type: 'object', properties: {} },
  },
  {
    name: 'id/on-root-array',
    input: {
      $id: 'https://example.com/list.json',
      type: 'array',
      description: 'dropped',
      items: { type: 'string' },
    },
  },

  // References
  {
    name: 'ref/unresolved-without-dereference',
    input: {
      type: 'object',
      properties: { a: { $ref: '#/definitions/x' } },
      definitions: { x: { type: 'string' } },
    },
  },
  {
    name: 'ref/definitions',
    deReference: true,
    input: {
      type: 'object',
      required: ['a'],
      properties: {
        a: { $ref: '#/definitions/x' },
        b: { $ref: '#/definitions/o' },
      },
      definitions: {
        x: { type: 'string' },
        o: { type: 'object', properties: { e: { enum: ['P', 'Q'] } } },
      },
    },
  },
  {
    name: 'ref/defs',
    deReference: true,
    input: {
      type: 'object',
      properties: { a: { type: 'array', items: { $ref: '#/$defs/i' } } },
      $defs: { i: { type: 'object', properties: { n: { type: 'number' } } } },
    },
  },
  {
    name: 'ref/missing-target',
    deReference: true,
    input: {
      type: 'object',
      properties: { a: { $ref: '#/definitions/nope' } },
    },
  },
]

export const convertCases = (): ConvertCase[] => [
  ...sampleCases(),
  ...edgeCases(),
]

/**
 * Values the type guards and exported zod schemas are checked against: every
 * convert input plus each property, items and enum value reachable from it.
 */
export const guardValues = (): { name: string; value: any }[] => {
  const values: { name: string; value: any }[] = []
  const visit = (name: string, value: any, depth: number): void => {
    values.push({ name, value })
    if (depth > 3 || value === null || typeof value !== 'object') {
      return
    }
    if (Array.isArray(value)) {
      value
        .slice(0, 3)
        .forEach((item, i) => visit(`${name}[${i}]`, item, depth + 1))
      return
    }
    if (value.properties && typeof value.properties === 'object') {
      Object.entries(value.properties).forEach(([key, prop]) =>
        visit(`${name}.properties.${key}`, prop, depth + 1),
      )
    }
    if (value.items !== undefined) {
      visit(`${name}.items`, value.items, depth + 1)
    }
  }
  edgeCases()
    .concat(sampleCases().filter((c) => !c.name.endsWith('/dereferenced')))
    .forEach((c) => visit(c.name, c.input, 0))
  return values
}
