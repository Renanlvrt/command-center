# Claude Sentry: Antigravity/Gemini Configuration Guide

This document provides the Gemini-adapted configuration for Claude Sentry, using **Antigravity** patterns instead of Claude-specific configurations.

## Quick Start

```bash
# Install Sentry with Antigravity/Gemini support
./install.sh --target antigravity typescript python

# Or use the bundled setup script
npm run setup:gemini
```

This installs Sentry components into your project's `.agent/` directory for Gemini/Antigravity to consume.

---

## Antigravity Directory Mapping

Claude Sentry maps its component structure to match Antigravity's expected layout:

| Sentry Source | Antigravity Destination | Purpose |
|---------------|------------------------|---------|
| `rules/` | `.agent/rules/` | Orchestration rules and policies |
| `workflows/` | `.agent/workflows/` | Multi-session workflows and approval gates |
| `skills/` | `.agent/skills/` | Sentry skills: dashboard, bouncer, cost-tracker |
| `agents/` | `.agent/agents/` | Multi-session agent configurations |

---

## Directory Structure After Install

```
your-sentry-project/
├── .agent/
│   ├── rules/
│   │   ├── token-optimization.md           # Token budgeting rules
│   │   ├── session-orchestration.md        # Multi-session policies
│   │   ├── safety-gates.md                 # Approval gate rules
│   │   ├── cost-control.md                 # Spending limits
│   │   └── remote-approval.md              # Mobile/wearable approval flow
│   │
│   ├── workflows/
│   │   ├── session-launch.md               # Start multi-session cluster
│   │   ├── approval-gate.md                # Plan-First Gatekeeper workflow
│   │   ├── panic-revert.md                 # Atomic revert workflow
│   │   ├── cost-report.md                  # Daily cost reporting
│   │   ├── health-check.md                 # Session health monitoring
│   │   └── remote-approval.md              # Phone/watch approval flow
│   │
│   ├── skills/
│   │   ├── sentry-dashboard.md             # Sidebar UI control
│   │   ├── token-bouncer.md                # Local LLM preprocessing
│   │   ├── cost-analyzer.md                # Analytics and reporting
│   │   ├── session-orchestrator.md         # Multi-session manager
│   │   └── panic-button.md                 # Safe revert mechanism
│   │
│   ├── agents/
│   │   ├── backend-agent.toml              # Backend Claude session config
│   │   ├── frontend-agent.toml             # Frontend Claude session config
│   │   ├── docs-agent.toml                 # Documentation Claude session config
│   │   └── local-bouncer.toml              # Local Mistral/Gemini config
│   │
│   └── ecc-install-state.json              # Tracks Sentry installation state
```

---

## The `openai.yaml` Agent Configuration

Each Sentry skill under `.agent/skills/` contains an `agents/openai.yaml` file that configures it for Gemini:

```yaml
# .agent/skills/sentry-dashboard/agents/openai.yaml
interface:
  display_name: "Sentry Dashboard"
  short_description: "Multi-session orchestration and monitoring overlay"
  brand_color: "#1F2937"
  default_prompt: "Monitor all Claude sessions, show token usage and health status"
  icon: "monitor"
  
policy:
  allow_implicit_invocation: true
  allow_background_execution: true
  timeout_seconds: 300

capabilities:
  - "sidebar-overlay"
  - "multi-session-management"
  - "real-time-monitoring"
  - "hotkey-integration"

requirements:
  - "electron-runtime"
  - "local-llm-integration"
  - "sqlite-database"
```

| Field | Purpose |
|-------|---------|
| `display_name` | Human-readable name in Gemini/Antigravity UI |
| `short_description` | Brief description of skill |
| `brand_color` | Hex color for visual badge |
| `default_prompt` | Suggested prompt when invoked |
| `icon` | Icon name from icon library |
| `allow_implicit_invocation` | Gemini auto-activates based on context |
| `allow_background_execution` | Skill runs without blocking |
| `timeout_seconds` | Max execution time before timeout |
| `capabilities` | What this skill can do |
| `requirements` | External dependencies |

---

## Sentry Skills Manifest

### 1. **Sentry Dashboard** (`sentry-dashboard.md`)
- **Purpose**: Controls the persistent sidebar UI
- **Implicit Invocation**: When Gemini detects "show dashboard" or monitoring intent
- **Capabilities**: 
  - Render transparent overlay
  - Manage hotkey bindings (Ctrl+Shift+S)
  - Theme toggle (dark/light)

### 2. **Token Bouncer** (`token-bouncer.md`)
- **Purpose**: Local LLM preprocessing and prompt optimization
- **Implicit Invocation**: When a prompt exceeds complexity threshold
- **Capabilities**:
  - Image → Markdown parsing
  - Document summarization
  - Prompt normalization
  - Cost estimation

### 3. **Cost Analyzer** (`cost-analyzer.md`)
- **Purpose**: Real-time token tracking and spend analytics
- **Implicit Invocation**: On session completion or on-demand
- **Capabilities**:
  - Per-session token counting
  - Historical trend analysis
  - Budget alert triggers
  - CSV/JSON export

### 4. **Session Orchestrator** (`session-orchestrator.md`)
- **Purpose**: Manages multiple Claude instances
- **Implicit Invocation**: When >1 session is detected
- **Capabilities**:
  - Launch/pause/resume sessions
  - Route work to idle agents
  - Monitor health (memory, latency)
  - Aggregate console output

### 5. **Panic Button** (`panic-button.md`)
- **Purpose**: Atomic revert of all AI changes
- **Explicit Invocation**: Requires user confirmation
- **Capabilities**:
  - Git commit revert
  - File rollback
  - Change audit log
  - Undo-the-undo safety

---

## Antigravity Workflow Mapping

Each `.agent/workflows/` file maps to a specific Sentry orchestration use case:

### Workflow: `session-launch.md`
Triggered when user opens Sentry or explicitly requests a new session.

```yaml
trigger: "user-starts-sentry" OR "multi-session-request"
steps:
  1. Read session config from `.agent/agents/*.toml`
  2. Validate Claude API keys in OS keychain
  3. Initialize local LLM Bouncer (Mistral/Gemini)
  4. Launch N Claude sessions in parallel
  5. Display session cards in sidebar
  6. Start health monitoring loop
success_condition: "All sessions initialized and responsive"
timeout: 30 seconds
fallback: "Display error and offer manual configuration"
```

### Workflow: `approval-gate.md`
Claude presents a 3-sentence plan; user approves in 10 seconds or action auto-rejects.

```yaml
trigger: "claude-ready-to-act"
steps:
  1. Bouncer validates plan is 3 sentences or fewer
  2. Dashboard displays plan with countdown timer
  3. If 10 seconds elapsed without approval: AUTO_REJECT
  4. If approved: Resume Claude execution
  5. If rejected: Log reason and suggest alternative
success_condition: "Plan approved and Claude proceeds"
timeout: 10 seconds
fallback: "Default to reject; log why user rejected"
```

### Workflow: `panic-revert.md`
User hits Panic Button; all changes in last N minutes are rolled back.

```yaml
trigger: "user-presses-panic-button"
steps:
  1. Show confirmation dialog (>10 files will be affected)
  2. Determine target: git commits or file changes?
  3. Execute `git revert` or restore from temp backup
  4. Update Sentry changelog with reversion summary
  5. Offer "Undo the Undo" for 60 seconds
success_condition: "All changes reverted; git log updated"
timeout: 5 seconds
fallback: "Abort revert if git not available; show manual steps"
```

### Workflow: `cost-report.md`
Daily cost summary and budget alert checks.

```yaml
trigger: "daily-schedule" OR "user-requests-report"
steps:
  1. Query SQLite for today's tokens (per session)
  2. Calculate cost using live API pricing
  3. Compare against daily budget threshold
  4. Generate summary: total spend, projections, trends
  5. If over budget: trigger BUDGET_ALERT
success_condition: "Report generated and displayed"
timeout: 30 seconds
fallback: "Cache last known costs if API unreachable"
```

### Workflow: `remote-approval.md`
Mobile/wearable approval flow (async).

```yaml
trigger: "approval-required" AND "user-away-from-desk"
steps:
  1. Capture session context (task, plan, scope)
  2. Send Firebase push to user's phone/watch
  3. Notification expires in 60 seconds
  4. User taps "Yes"/"No" on device
  5. Backend routes approval back to Sentry
  6. Session resumes or rejects based on response
success_condition: "User responded before timeout"
timeout: 60 seconds
fallback: "Default to reject if no response; retry via SMS"
```

---

## Managing Your Installation

### Check What's Installed

```bash
node scripts/list-installed.js --target antigravity
```

Output example:
```
✓ .agent/skills/sentry-dashboard/SKILL.md
✓ .agent/skills/token-bouncer/SKILL.md
✓ .agent/workflows/approval-gate.md
✓ .agent/rules/token-optimization.md
✓ .agent/agents/backend-agent.toml
```

### Repair a Broken Install

```bash
# Diagnose
node scripts/doctor.js --target antigravity

# Restore missing files
node scripts/repair.js --target antigravity
```

### Uninstall

```bash
node scripts/uninstall.js --target antigravity
```

### Install State

The installer writes `.agent/ecc-install-state.json` to track Sentry's installed files. This enables safe uninstall and repair — Sentry never touches files it didn't create.

---

## Adding Custom Sentry Skills

To add a new skill (e.g., "slack-bot-integration"):

1. Create the skill under `skills/slack-bot-integration/SKILL.md`:
   ```markdown
   # Slack Bot Integration Skill
   
   Enables Sentry to post session updates and cost reports to Slack.
   
   ## Usage
   /sentry slack-setup <webhook-url>
   ```

2. Add agent config at `.agent/agents/slack-bot-integration.toml`:
   ```toml
   [agent]
   name = "slack-bot-integration"
   type = "skill"
   description = "Send Sentry updates to Slack"
   
   [trigger]
   implicit = true
   events = ["session-complete", "budget-alert", "health-warning"]
   ```

3. Add Antigravity metadata at `.agents/skills/slack-bot-integration/agents/openai.yaml`:
   ```yaml
   interface:
     display_name: "Slack Notifier"
     short_description: "Post Sentry alerts to Slack"
     brand_color: "#36C5F0"
   ```

4. Mirror SKILL.md to `.agents/skills/slack-bot-integration/SKILL.md`

5. Mention in PR that you added Antigravity/Gemini support

---

## Running Sentry with Gemini

### Environment Setup

```bash
export GEMINI_API_KEY="your-key-here"
export CLAUDE_API_KEY="your-key-here"
export LOCAL_LLM_MODEL="mistral" # or "gemini-pro" for local variant
```

### Start Sentry

```bash
# Via npm
npm start

# Or via Antigravity CLI
antigravity start --project ./

# Or via Gemini (if integrated)
gemini run sentry
```

### Verify Installation

```bash
# Check all skills are loaded
curl http://localhost:9000/api/skills

# Check session health
curl http://localhost:9000/api/sessions

# Check cost dashboard
curl http://localhost:9000/api/analytics/today
```

---

## Comparison with Other Targets

| Feature | Claude Code | Cursor | Codex | Antigravity | Gemini |
|---------|-------------|--------|-------|-------------|--------|
| Config root | `~/.claude/` | `.cursor/` | `~/.codex/` | `.agent/` | `.agent/` |
| Scope | User-level | Project-level | User-level | Project | Project |
| Skills format | Nested | N/A | Flat | Flat YAML | Flat YAML |
| Workflows | Slash commands | N/A | N/A | `.agent/workflows/` | `.agent/workflows/` |
| Multi-agent | Basic | N/A | N/A | Native | Native |
| Install state | JSON | JSON | JSON | JSON | JSON |
| Local LLM Support | Limited | Limited | Limited | Full | Full |

---

## Troubleshooting

### Sentry dashboard not showing
- Verify `.agent/` directory exists in project root
- Check `ecc-install-state.json` was created
- Run `node scripts/doctor.js --target antigravity`

### Skills not loading in Gemini
- Ensure `.agent/skills/*/agents/openai.yaml` exists
- Verify frontmatter in SKILL.md files
- Check `allow_implicit_invocation` is `true` for auto-load

### Workflows not triggering
- Verify `.agent/workflows/` files have valid trigger conditions
- Check agent config references correct workflow paths
- Test via: `curl -X POST http://localhost:9000/api/workflows/approval-gate`

### Local LLM Bouncer failing
- Ensure Mistral is running: `ollama serve mistral`
- Check endpoint: `http://localhost:11434`
- Fallback to cloud Gemini if local unavailable

### Session orchestration stalling
- Check Claude API key in OS keychain: `security find-generic-password -s "claude-api-key"`
- Verify token quota: `curl https://api.anthropic.com/v1/tokens -H "Authorization: Bearer $CLAUDE_API_KEY"`
- Reduce `max_concurrent_sessions` in config if hitting rate limits

---

## Performance Tuning

### Optimize Local LLM Response Time
```toml
[local_llm]
model = "mistral:7b"  # Smaller, faster model
cache_embeddings = true
max_cache_size = "500mb"
```

### Reduce Sidebar Memory Usage
```toml
[ui]
max_cached_sessions = 5
history_retention_days = 7
screenshot_cache_limit = "100mb"
```

### Optimize Token Efficiency
```toml
[bouncer]
aggressive_summarization = true
image_compression = "high"
context_window_limit = 4000
```

---

## Related Resources

- [PRD.md](./PRD.md) — Full product requirements and vision
- [BEST_PRACTICES.md](./docs/BEST_PRACTICES.md) — Sentry coding and workflow standards
- [SKILLS.md](./docs/SKILLS.md) — Detailed skill documentation
- [ANTIGRAVITY-GUIDE.md](https://github.com/affaan-m/everything-claude-code/blob/main/docs/ANTIGRAVITY-GUIDE.md) — Reference implementation

