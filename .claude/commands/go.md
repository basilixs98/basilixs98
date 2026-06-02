# Preflight Check

Run all quality checks before declaring a task complete.

## Steps

1. Run the test suite: `npm test` (or the project's test command)
2. Run the linter: `npm run lint`
3. Run the TypeScript compiler: `npx tsc --noEmit` (if applicable)
4. Check for unintended changes: `git diff --stat`
5. Look for leftover debug code: `grep -rn "console\.log\|debugger\|TODO\|FIXME\|HACK" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" src/`

## Report

Summarize results as:

```
## Preflight Check

- Tests: PASS/FAIL (X passed, Y failed)
- Lint: PASS/FAIL (X issues)
- Types: PASS/FAIL
- Leftover debug code: NONE / [list]
- Unintended changes: NONE / [list files]

Status: READY / NOT READY
```

If NOT READY, fix the issues automatically and re-run.
