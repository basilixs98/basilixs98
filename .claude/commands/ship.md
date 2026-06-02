# Ship

From working code to a clean PR. Runs review, commits, pushes, and creates a PR.

## Steps

1. **Preflight**: Run `/go` checks first. Stop if NOT READY.

2. **Self-review**: Review your own changes using the code-reviewer agent.
   - `git diff` to see all changes
   - Check for Must Fix items
   - Fix any issues found

3. **Commit**: Create a clean commit.
   - Stage only relevant files (no .env, no node_modules, no generated files)
   - Write a concise commit message explaining WHY, not WHAT
   - One commit per logical change

4. **Push**: Push to the current branch.
   - `git push -u origin [branch-name]`

5. **PR**: Create a pull request.
   - Title: short, under 70 characters
   - Body: bullet points of what changed and why
   - Include test plan

## Rules
- Never push to main/master.
- Never commit secrets or .env files.
- If preflight fails, fix issues before continuing.
- Ask the user for the PR title if the changes are ambiguous.
