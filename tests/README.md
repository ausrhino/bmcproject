# Tests

There is no Playwright suite in this repo, and nothing lives in this folder.

- Unit tests: `node:test` suites next to the pure logic modules they cover (`src/**/*.test.ts`), run by Node's built-in type stripping with no extra dependencies.
- `npm run test` runs `next typegen`, `tsc --noEmit`, then those suites. `npm run verify` runs `test` then `build`.
- Visual changes: a browser check of the affected pages, and a preview deploy when a change needs showing to someone.
