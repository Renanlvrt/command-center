# Session Orchestration Rules

## Purpose
Manage concurrent agent loops and maintain session isolation to prevent cross-contamination and context bloating.

## Mandatory Rules
- **Maximum Concurrency:** Allow a maximum of 5 concurrent active sessions. Additional requests must be queued.
- **Role Isolation:** A `backend-agent` session must not cross-pollinate variables or scratchpads with a `frontend-agent` session unless explicitly instructed through the Orchestrator.
- **Resource Routing:** Distribute tasks to the agent with the highest health score (`idle_time + inverse(memory_usage) + inverse(latency)`).
- **Graceful Termination:** Terminated sessions must flush their summaries into the `session-history` SQLite table before dying. They must not vanish silently.
- **Memory Limit Check:** If a session's memory footprint or token accumulation rate spikes beyond normal bounds, trigger a warning. If it persists for >5 minutes, pause the session automatically.

## Prohibited Behaviors
- DO NOT start a loop inside a loop unless explicitly instructed by the user via the `Sentry Dashboard`. 
- NEVER let a stalled session consume tokens indefinitely. Implement strict timeout thresholds (max 60 seconds of inactivity = sleep).
