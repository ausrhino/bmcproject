# Tests

This folder holds no runnable tests. The checks live with the code they cover, and the repo installs no test runner or browser automation.

- `npm run test` runs `next typegen`, then `tsc --noEmit` (the whole project type-check), then the `node:test` suites in `src/**/*.test.ts` through Node's built-in TypeScript type stripping. Nothing else is installed.
- `npm run verify` runs `test` and then `build` (the static export); the pre-push hook runs it on every push.
- Visual changes are checked by loading the built site in a browser, and by a preview deploy when a change needs showing to someone.
