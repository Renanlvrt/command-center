# Sentry Solutions Ltd. Org Chart (3-Tier Model)

This is the central roster governing Sentry's operations. The Director and Managers read this manifest to understand exactly which nodes exist and their jurisdiction.

### Tier 1: Executives
- **director-agent**: Brainstorms macro-goals, proposes rules, outputs Epics.

### Tier 2: Middle Management
- **frontend-manager-agent**: Dispatches skills/tickets to Frontend UI nodes. Rolls up metrics.
- **backend-manager-agent**: Dispatches skills/tickets to Core nodes. Rolls up metrics.

### Tier 3: Frontend Nodes (Domain: `/src/renderer/`, `/tests/ui/`)
- **react-component-agent**: Constructs isolated JSX UI components.
- **tailwind-stylist-agent**: Applies ghost styling attributes.
- **state-manager-agent**: Mounts Zustand/Redux logical stores.
- **ui-tester-agent**: Emits Jest UI testing validations.

### Tier 3: Backend Nodes (Domain: `/src/main/`, `/src/preload/`, `/src/shared/`)
- **electron-main-agent**: Invokes native OS processes and HW bridges.
- **electron-preload-agent**: Validates isolated `contextBridge` mappings.
- **ipc-router-agent**: Defines bidirectional telemetry handlers.
- **security-reviewer-agent**: Audits backend pathways for XSS/RCE exploits.

### Operations & Maintenance
- **code-reviewer-agent**: Enforces style matrices vs `BEST_PRACTICES`.
- **refactor-cleaner-agent**: Prunes redundant tree bloat per Manager request.

> NOTE: Any `[feature]` outside these scopes must be dynamically requisitioned via the `onboard-worker` workflow!
> DIRIGENT NOTE: If a new project subset requires a standalone silo (e.g. `database`, `marketing`), use the `onboard-manager.md` workflow to autonomously spawn a new Tier 2 leader and their respective comms structures.
