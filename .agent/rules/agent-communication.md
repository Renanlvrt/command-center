# Sentry Communication Rules (3-Tier Protocol)

To minimize context bloating across huge swaths of `.ts` files, this simulated company uses an extremely rigid top-down assignment protocol paired with bottom-up localized summary reporting.

## 1. Top-Down Cascade
- **Director Brainstorms**: The `director-agent` defines project macro-goals based on user intent and drops `.md` instructions into `.agent/comms/epics/`.
- **Managers Dispatch**: The `frontend-manager-agent` and `backend-manager-agent` read the Epics that concern their departments. They translate these into isolated code requirements and write task `.md` tickets to `.agent/comms/tickets/frontend/` or `.../backend/`. **Crucially, the Manager specifies which skills (e.g. `/sentry bouncer`) the worker should invoke natively in the ticket.**
- **Workers Execute**: The Tier 3 workers (`react-component-agent`, `electron-main-agent`, etc.) read their department tickets, mutate `/src/` directories directly, and stop when their specific bounds are met.

## 2. Bottom-Up Cascade
- **Worker Summaries**: Upon completion, a worker MUST drop a lightweight `.md` manifest detailing the files changed and bugs bypassed into `.agent/comms/worker-summaries/[dept]/`. **(No chatty payloads or full raw code blocks.)**
- **QA Verification**: `ui-tester` or `code-reviewer` reads those worker summaries, spots any Sentry `BEST_PRACTICES` violations or Jest failures, and writes Bug Tickets right back into `.agent/comms/tickets/[dept]/`.
- **Management Roll-Up**: The Department Managers read all completed `worker-summaries` daily. They synthesize this data and write a single, detailed statistical report to `.agent/comms/management-summaries/`.
- **Director Review**: The Director reads ONLY the `management-summaries`. 

## Prohibited Behaviors
- **NO CHATTY CONTEXT**: Agents MUST NOT load full files from peers they don't explicitly rely on.
- A Backend Worker NEVER reads `.agent/comms/worker-summaries/frontend/`.
- The Director NEVER reads raw `/src/` files or Tier 3 `worker-summaries`.
