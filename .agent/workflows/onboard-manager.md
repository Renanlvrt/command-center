# Dynamic Manager Onboarding Workflow

## Trigger
`director-detects-structural-bottleneck` OR `user-requests-new-department`

## Steps
1. **Department Definition**: The Orchestrator determines the scope for the entirely new department (e.g., `database`, `devops`, `cloud`).
2. **Generate Agent Config**: Write a `[new-dept]-manager-agent.toml` mapped to the standard Tier 2 Manager protocol:
   - Must `Read` from `.agent/comms/epics/` and `.agent/comms/worker-summaries/[new-dept]/`
   - Must `Write` to `.agent/comms/management-summaries/` and `.agent/comms/tickets/[new-dept]/`
3. **Initialize Folder Structure**: Automatically spawn:
   - `.agent/comms/tickets/[new-dept]/`
   - `.agent/comms/worker-summaries/[new-dept]/`
4. **Register Executive**: Append the new Manager's specific jurisdiction and goals directly onto `.agent/rules/org-chart.md`.
5. **Brief the Dirigent**: The `director-agent` is immediately notified that this newly spawned Manager is online, allowing the Director to instantly begin routing targeted Epics to this new department head.

## Success Condition
`org-chart.md is populated with the new Manager title, the comms directories are primed, and the Director routes Epics seamlessly into the new silo.`

## Timeout
`30 seconds`

## Fallback
`Abort the manager generation if folder structure clashes occur. Prompt User via Director.`
