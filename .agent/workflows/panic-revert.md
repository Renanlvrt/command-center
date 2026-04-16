# Panic Revert Workflow

## Trigger
`user-presses-panic-button` OR `/sentry panic`

## Steps
1. **Confirmation Intercept**: Prompt a warning dialog detailing the number of files affected (e.g. ">10 files will be affected!").
2. **Determine Target**: Calculate whether this requires `git revert` commits OR local file restoration. 
3. **Rollback**:
    - Execute reverse-patching to undo changes made in the last 5 minutes.
    - If uncommitted changes exist, wipe the tracked files and revert to the backup stash created by previous approval gates.
4. **Log the Undo**: Update Sentry SQLite changelog with reversion summary metadata.
5. **Safety Net**: Offer "Undo the Undo" dynamically for exactly 60 seconds post-panic. Keep sessions paused throughout.

## Success Condition
`All changes reverted; git log updated; sessions paused.`

## Timeout
`5 seconds`

## Fallback
`Abort revert if git not available; present user with comprehensive manual steps mapping changed boundaries instead.`
