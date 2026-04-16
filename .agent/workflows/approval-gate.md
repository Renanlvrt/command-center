# Approval Gate Workflow

## Trigger
`claude-ready-to-act` AND `action-requires-mutation`

## Steps
1. **Plan Validation**: Token bouncer (local LLM) validates Claude's plan is 3 sentences or fewer. If >3 sentences, asks Claude internally to revise before prompting the user.
2. **Display**: Sentry dashboard immediately pops out the generated Plan with a countdown timer.
3. **Countdown Mode**: A rigorous 10-second timer begins ticking. 
4. **Resolution**:
    - If 10 seconds empty-elapses: trigger **AUTO_REJECT**.
    - If user taps `Approve`: immediately trigger **RESUME**.
    - If user taps `Reject`: log rejection reason securely into memory, suggest alternatives, back out the agent attempt.

## Success Condition
`Plan approved and Claude proceeds` OR `Auto-reject successfully blocked unexpected execution`

## Timeout
`10 seconds`

## Fallback
`Default to reject; log why user explicitly rejected or timed out in SQLite`
