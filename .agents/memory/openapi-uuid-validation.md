---
name: OpenAPI UUID validation compatibility
description: Keep generated UUID validators compatible with the Zod version used in this workspace.
---

Represent UUID identifiers in OpenAPI with a string `pattern` rather than `format: uuid`. The current Orval output maps `format: uuid` to `.uuid()`, which is unavailable in this workspace's generated Zod 3 runtime. The UUID pattern still validates request and response identifiers.

**Why:** Code generation succeeded, but the generated library typecheck failed on the unsupported Zod method.

**How to apply:** Use the existing UUID regex pattern for OpenAPI path parameters and schema fields, then rerun codegen. Do not patch generated files directly.
