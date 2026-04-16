# Session Orchestrator Skill

Manages parallel Claude interactions and state machines. Determines worker queue priorities when 5+ interactions overlap constraint budgets.

## Capabilities
- Hot-swap agents into and out of execution streams.
- Monitors backend processes to detect looping cycles.
- Pauses idle sessions to freeze token flow.

## When to use
Whenever you notice more than 1 session detected, implicitly routing work to idle loop nodes.

## Example Usage
`/sentry orchestrator launch --sessions backend,frontend`
`/sentry orchestrator distribute-task --task "code-review"`
