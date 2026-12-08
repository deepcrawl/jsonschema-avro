# Changelog

## v5.0.0 (unreleased)

- Moved from zod 3 to zod 4 (`^4.6.7`). Zod 3 has no fixed release for [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5), so installing this package no longer pulls it in.
- `convert()` is unchanged: every recorded input gives the same Avro schema or the same error as v4.1.0.
- Breaking for code that uses the exported zod schemas (`JSONSchemaSchema`, `JSONSchema4Schema`, `JSONSchema7Schema`, ...) directly: they are now zod 4 schemas, so they cannot be composed with zod 3 schemas, and a failed `parse` throws zod 4's `ZodError`. Issue messages use zod 4 wording (`Expected string, received number` becomes `Invalid input: expected string, received number`), a wrong `type` literal reports `invalid_value` instead of `invalid_literal`, and union issues list their branches in `errors` instead of `unionErrors`.
- The exported schemas and the type guards now accept `Date`, `Map` and `Set` instances where an object schema is expected, as zod 4 treats them as objects. JSON input cannot contain these.

## v4.1.0 (21/07/2026)

- Version-specific JSON Schema types (`JSONSchema4`, `JSONSchema6`, `JSONSchema7` and their zod schemas) are re-exported from the package root.

## v4.0.0 (21/07/2026)

- Dual CJS/ESM output via tsdown with a package.json `exports` map; `import` now receives genuine ESM (the default export is the convert function under Node ESM interop, fixing `TypeError: ... is not a function` in ESM consumers).
- `convert` is also available as a named export.
- JSON Schema types (`JSONSchema`, `JSONSchema4`, ...) are re-exported from the package root; deep imports into `dist/src/...` are no longer possible (breaking).
- Unwrapped the CJS default export of `@json-schema-tools/dereferencer` so `deReferenceJsonSchema: true` works from the ESM build.

## v2.1.0 (13/05/2023)

- Doc property removed from array types. (frk-dc)
- Omit undefined or boolean item types. (frk-dc)
- Process complex array types (array of arrays/enums/objects). (pdanpdan)
- Process default on all structure types. (pdanpdan)

## v2.0.0 (26/04/2023)

- JSON schema number type now converts to double Avro type.

## v1.8.1 (13/04/2023)

- Remove unwanted console.log.

## v1.8.0 (01/04/2023)

- Support for JSON schema draft v6+ schema IDs. (mikeb1rd)
- Support for optional arrays and arrays with multiple types. (mikeb1rd)
- Convert enums without null but are optional. (mikeb1rd)

## v1.7.0 (19/03/2023)

- Nullable enums now supported. (mikeb1rd)

## v1.6.1 (08/10/2022)

- Fields now have unique names. (pdanpdan)

## v1.6.0 (27/04/2019)

- Supports optional properties.

## v1.5.0 (07/04/2019)

- Namespace and name of initial Avro record now generated from JSON Schema ID.

## v1.4.0 (03/12/2018)

- Array elements now supported. (pdanpdan)

## v1.3.1 (18/04/2018)

- Allows object properties to be omitted.

## v1.3.0 (23/02/2018)

- Supports namespaces.
- Supports default values.
- Supports fields with multiple types.

## v1.2.0 (20/02/2018)

- Now supports descriptions.

## v1.1.0 (14/06/2017)

- Now supports `enum` properties.

## v1.0.0 (10/06/2017)

- Initial release.
