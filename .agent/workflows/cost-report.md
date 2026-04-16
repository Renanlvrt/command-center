# Cost Report Workflow

## Trigger
`daily-schedule` OR `user-requests-report` OR `budget-threshold-passed`

## Steps
1. **Aggregate Tokens**: Query SQLite for today's tokens segregated strictly by active `session_id`. 
2. **Pricing Map**: Calculate using dynamic API prices (default: $0.003 input / $0.015 output per 1k if no dynamic API sync provided for the models).
3. **Budget Analysis**: Compare against the $25.00 daily threshold (customizable). Validate whether threshold >80%, 100%, or 110% has been hit.
4. **Generate Summary**: Create an analytical summary (total spend, week projections, anomaly warnings like memory leaks).
5. **Threshold Action**: If over 100% budget, trigger BUDGET_ALERT push notification and pause sessions.

## Success Condition
`Report generated, SQLite logged, and displayed cleanly without blocking API runtime.`

## Timeout
`30 seconds`

## Fallback
`Cache last known prices and log offline usage correctly.`
