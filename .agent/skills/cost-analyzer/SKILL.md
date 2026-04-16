# Cost Analyzer Skill

Real-time token and budget spending calculations across active processes. Sub-hook metrics.

## Capabilities
- Extrapolates costs off Anthropic models parameters via SQLite.
- Pings alerts directly when daily-thresholds bypass limits (80%, 100%, 110%).
- Data table exportation to CSV/JSON mapping spend-clusters.

## When to use
Whenever you invoke large model loops or wish to query runtime analytical spending structures natively from Sentry. 

## Example Usage
`/sentry cost today`
`/sentry cost per-session`
`/sentry cost set-budget --daily 50.00`
