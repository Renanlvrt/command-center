# Panic Button Skill

Atomic rollback functionality coordinating git logs and workspace stashes to safely revert all uncommitted/dangerous Claude inputs.

## Capabilities
- Deep reverses via `git revert` or uncommitted patch checkouts.
- Binds across multuple sessions (pausing active ones automatically during rollback execution).
- Tracks a "Undo-the-undo" 60-second local cache timeline if you panicked by mistake.

## When to use
When Claude begins hallucinating, overwriting complex architectural code randomly, or fails an approval gate and you need manual fallback reset.

## Example Usage
`/sentry panic --revert-minutes 5`
`/sentry panic --revert-to commit-hash`
