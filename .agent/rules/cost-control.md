# Cost Control Rules

## Purpose
Monitor and artificially throttle API spending across all active agents.

## Mandatory Rules
- **Always Track:** the system must log every input and output token sent to the Anthropic API into the local `costs` SQLite table.
- **Pricings Synchronization:** Ensure calculations are dynamically updated, prioritizing `$0.003/1K` (input) and `$0.015/1K` (output) as baseline calculations if realtime sync fails.
- **Threshold Interrupts:**
  - `80% of budget`: Notify the user via the Sentry Dashboard (Yellow Warning).
  - `100% of budget`: Trigger a Red Alert, notify via pushes, and pause all executing sessions immediately.
  - `110% of budget`: Critical failure mode. Instantly kill pending HTTP requests to Claude API.
- **Anomaly Interlock:** If the 7-day average spend is deviated by >+30% in less than one hour, trigger a cost anomaly alert and request the user to review the sessions.

## Prohibited Behaviors
- NEVER ignore token counts when caching or compacting.
- DO NOT bypass the active session stop mechanism. When budget is 100%, agents freeze immediately. No exceptions.
