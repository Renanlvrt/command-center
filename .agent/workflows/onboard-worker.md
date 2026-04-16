# Dynamic Worker Onboarding Workflow

## Trigger
`manager-detects-missing-skillset` OR `user-explicitly-requests-new-worker`

## Steps
1. **Scope Definition**: The Orchestrator automatically negotiates the narrowest possible bounds for the new worker's domain folder (e.g., `/src/networking/`).
2. **Generate Agent Config**: Generate a new isolated `[topic]-worker-agent.toml` explicitly matching the Sentry `allow_file_deletion=false` and `isolate_scratchpad=true` corporate configurations inside the `.agent/agents/` payload space.
3. **Register Employee**: Append the new agent's descriptor onto the `.agent/rules/org-chart.md` list natively, mapping out its directory scope.
4. **Initialize Sandboxes**: Verify that the targeted `/src/` directories are initialized with a boilerplate entrypoint or `gitkeep` logic to facilitate parsing.

## Success Condition
`org-chart.md is populated and the Planner immediately regains context capabilities passing tickets to the newly initiated subagent.`

## Timeout
`20 seconds`

## Fallback
`Default back to the core workers and flag the User detailing structural generation failures.`
