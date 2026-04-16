# Remote Approval Workflow

## Trigger
`approval-required` AND `user-away-from-desk`

## Steps
1. **Context Snapshot**: Condense session context via the Token Bouncer into a <50-word payload detailing action, scope, and estimated $ cost.
2. **Device Push**: Invoke Firebase push-notification bridging to broadcast into the configured Watch/Phone tokens over secure TLS. Include randomized UUID metadata deep-links.
3. **Countdown Phase**: Start strict 60 seconds timer loop intercept monitoring backend. 
4. **Tapped Interaction**: Capture binary response string variables (`Approve`/`Reject`).
5. **Backend Dispatch**: Inform SQLite and trigger session resume mapping via `approval_id`.

## Success Condition
`User responded before 60s timeout, response correctly correlated to halted active session ID.`

## Timeout
`60 seconds`

## Fallback
`Default to AUTO_REJECT if no response over 60 seconds. Attempt local fallback to SMS (Twilio) if standard TLS push handshake to Firebase initially fails.`
