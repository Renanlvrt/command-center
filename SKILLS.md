# Claude Sentry: Skills Reference

This document provides a detailed reference for all Claude Sentry skills. Skills are reusable capabilities that can be invoked to perform specific tasks within the orchestration system.

---

## Sentry Dashboard Skill

**Location**: `skills/sentry-dashboard/SKILL.md`

### Summary
Controls the persistent sidebar UI and user interface interactions.

### When to Use
- User needs to monitor active Claude sessions
- Toggling transparency or theme
- Managing session visibility
- Accessing real-time metrics

### Example Usage
```bash
/sentry dashboard --show
/sentry dashboard --theme dark
/sentry dashboard --opacity 0.75
/sentry dashboard --hotkey "ctrl+shift+s"
```

### Capabilities
- **Render Overlay**: Display persistent sidebar on right edge
- **Hotkey Management**: Bind global shortcuts (Ctrl+Shift+S default)
- **Theme Toggle**: Switch between dark and light modes
- **Transparency Control**: Adjust opacity (0.0–1.0)
- **Session Navigation**: Tab through active sessions
- **Quick Actions**: Pause, resume, terminate, inspect sessions

### Implementation Details

**Frontend Framework**: Electron + React + Tailwind CSS

**Layout**:
```
┌─────────────────────┐
│  Claude Sentry      │
│  [Sessions] [Cost]  │ ← Tabs
├─────────────────────┤
│                     │
│  Session 1 (Backend)│
│  ████░░░░ 45%       │ ← Progress bar
│  CPU: 12% | RAM: 45 │ ← Health metrics
│                     │
│  Session 2 (Frontend)
│  ███░░░░░░ 30%      │
│  CPU: 8% | RAM: 32  │
│                     │
│  [+ New Session]    │
└─────────────────────┘
```

**Default Dimensions**: 
- Width: Screen width / 6 (~200–300px depending on resolution)
- Height: Full screen height
- Position: Right edge, always-on-top

**Theme Support**:
- Dark: `#1F2937` background, `#F3F4F6` text
- Light: `#F9FAFB` background, `#111827` text
- Accent: `#3B82F6` (Sentry blue)

### Error Handling
- If Electron window fails: Display error in stdout and exit gracefully
- If theme file missing: Default to dark mode
- If hotkey conflicts with system: Show warning and suggest alternative
- If sidebar crashes: Auto-restart with last known state

### Performance Considerations
- Render cycle: 60 FPS (no dropped frames under normal load)
- Memory footprint: <50 MB (UI only, excluding session processes)
- Startup time: <1 second to first render

### Related Skills
- `session-orchestrator`: Provides data for dashboard display
- `cost-analyzer`: Feeds real-time cost to odometer widget
- `health-monitor`: Updates CPU/memory metrics

---

## Token Bouncer Skill

**Location**: `skills/token-bouncer/SKILL.md`

### Summary
Preprocesses prompts, images, and documents using local LLM to optimize tokens before Claude invocation.

### When to Use
- Prompt contains large PDF or document (>5 KB)
- Image needs to be parsed to text
- Prompt is verbose and needs compression
- User requests explicit prompt optimization
- Total context window would exceed 90% of model limit

### Example Usage
```bash
/sentry bouncer optimize --input "my-long-prompt.txt"
/sentry bouncer parse-image --file screenshot.png
/sentry bouncer summarize-doc --file report.pdf --max-words 200
/sentry bouncer check-tokens --text "$LONG_TEXT"
```

### Capabilities
- **Image Parsing**: Convert images → structured Markdown
- **Document Summarization**: Extract key points from PDFs/text files
- **Prompt Compression**: Remove redundancy while preserving intent
- **Token Estimation**: Pre-calculate Claude token cost
- **Context Optimization**: Suggest alternative approaches to reduce tokens
- **Caching**: Reuse summarizations for repeated inputs

### Implementation Details

**Local LLM**:
- Model: `mistral:7b` (running via Ollama on localhost:11434)
- Response time: 2–5 seconds typical
- Fallback: Cloud Gemini if local unavailable

**Summarization Strategy**:
1. Extract text structure (headings, lists, etc.)
2. Identify key entities and relationships
3. Compress while preserving semantic meaning
4. Format as Markdown for Claude readability

**Image Parsing Flow**:
```
Input Image
    ↓
[OCR + Vision Model]
    ↓
Structured Markdown
    ↓
Token Count Estimation
    ↓
Output to User
```

**Caching**:
- Storage: SQLite `cache_summaries` table
- TTL: 1 hour per unique input hash
- Eviction: LRU (least recently used) when cache exceeds 100 MB

### Error Handling
- **Local LLM unavailable**: Fallback to cloud Gemini (1-5 second latency increase)
- **Image unsupported**: Return error with list of supported formats
- **Document too large** (>50 MB): Reject with size limit message
- **Summarization fails**: Pass original text to Claude with warning log
- **Timeout** (>30s): Abort and return unprocessed input

### Performance Considerations
- Local model memory: ~500 MB (loaded once at startup)
- Concurrent requests: Serialize to 1 at a time (avoid OOM)
- Cache hit rate target: 70% (reduces latency to <100ms)
- Max file size: 50 MB
- Estimated token savings: 30–50% on large document/image prompts

### Related Skills
- `sentry-dashboard`: Display optimization suggestions in sidebar
- `cost-analyzer`: Track token savings achieved by this skill
- `session-orchestrator`: Queue preprocessing tasks

---

## Cost Analyzer Skill

**Location**: `skills/cost-analyzer/SKILL.md`

### Summary
Real-time token tracking, cost calculation, and spend analytics with budget alerts.

### When to Use
- User wants to view today's spending
- Checking token usage per session
- Setting or reviewing budget thresholds
- Generating historical reports
- Investigating cost anomalies

### Example Usage
```bash
/sentry cost today
/sentry cost per-session
/sentry cost set-budget --daily 50.00
/sentry cost export --format csv --days 30
/sentry cost anomaly-check
```

### Capabilities
- **Real-Time Tracking**: Live token/cost per session
- **Historical Analysis**: Daily/weekly/monthly trends
- **Budget Alerts**: Warn at 80%, 100%, 110% of threshold
- **Cost Attribution**: Show which session spent most
- **Projections**: Estimate month-end spend based on current rate
- **Anomaly Detection**: Alert on unusual spending patterns
- **Export**: Generate CSV/JSON reports

### Implementation Details

**Data Sources**:
- Claude API usage logs (queried via API)
- Local session token counters (incremented on each message)
- Pricing cache (updated daily from Anthropic pricing page)

**Calculation**:
```
Total Cost = (Input Tokens × Input Price) + (Output Tokens × Output Price)

Input Price: $0.003 per 1K tokens (baseline, check for current rates)
Output Price: $0.015 per 1K tokens (baseline, check for current rates)
```

**Storage**:
- Database: SQLite `costs` table
- Columns: session_id, timestamp, input_tokens, output_tokens, cost_usd
- Retention: 90 days (older entries archived)

**Alert Levels**:
- 50% of budget: Informational log
- 80% of budget: Yellow warning + notification
- 100% of budget: Red alert + notification + session pause
- 110% of budget: Critical alert + all sessions paused

**Budget Defaults**:
- Daily: $25.00 (adjustable by user)
- Monthly: $500.00 (derived from daily × 20 work days)

### Error Handling
- **Pricing API unreachable**: Use cached rates (warn user)
- **Database corruption**: Fall back to in-memory accumulation
- **Token count mismatch**: Log discrepancy and recalculate
- **Invalid budget input**: Reject and suggest minimum ($0.01)

### Performance Considerations
- Query latency: <500ms for daily summary
- Real-time update rate: Every 2 seconds
- Historical chart rendering: <1 second for 30-day range
- Export time: <5 seconds for 90-day CSV

### Related Skills
- `session-orchestrator`: Provides session-level data
- `sentry-dashboard`: Display cost odometer and budget meter
- `remote-approval`: Trigger notifications on budget alerts

---

## Session Orchestrator Skill

**Location**: `skills/session-orchestrator/SKILL.md`

### Summary
Manages multiple concurrent Claude sessions with health monitoring and workload distribution.

### When to Use
- Launching multiple Claude agents for parallel work
- Monitoring session health (memory, latency)
- Distributing work to idle sessions
- Pausing, resuming, or terminating sessions
- Detecting and recovering from session failures

### Example Usage
```bash
/sentry orchestrator launch --sessions backend,frontend,docs
/sentry orchestrator pause --session backend
/sentry orchestrator resume --session backend
/sentry orchestrator health-check
/sentry orchestrator distribute-task --task "code-review" --priority high
```

### Capabilities
- **Session Launch**: Initialize N concurrent Claude instances (max 5)
- **Health Monitoring**: CPU, memory, response latency tracking
- **Workload Distribution**: Route tasks to idle sessions
- **Session Control**: Pause, resume, terminate, inspect
- **Error Recovery**: Auto-restart failed sessions
- **Session Grouping**: Organize by project or role
- **Context Isolation**: Prevent session state leakage

### Implementation Details

**Session Lifecycle**:
```
IDLE → LAUNCHING (1-2s) → READY → ACTIVE → PAUSED → RESUMING → ACTIVE → TERMINATING → IDLE
```

**Health Metrics**:
- **Memory Usage**: Trend over 5-minute window; alert if increasing
- **Response Latency**: Track average API response time; alert if >5s
- **Token Rate**: Watch input/output token rate for anomalies
- **Last Activity**: Timestamp of last user interaction

**Workload Distribution Algorithm**:
1. Score each session by: idle_time + inverse(memory_usage) + inverse(latency)
2. Assign new task to highest-scoring session
3. If all sessions active: Queue task and assign when idle
4. If any session unhealthy: Exclude from routing

**Configuration**:
```typescript
interface SessionConfig {
  maxConcurrentSessions: 5;
  healthCheckIntervalMs: 5000;
  latencyAlertThresholdMs: 5000;
  memoryTrendSampleCount: 60; // 5 minutes at 5s intervals
  auto_restart_on_failure: true;
  session_timeout_ms: 3600000; // 1 hour
}
```

### Error Handling
- **API Rate Limit**: Queue tasks and retry with exponential backoff
- **Session Crash**: Log error, attempt auto-restart (max 3 retries)
- **Memory Leak Detected**: Alert user and offer session reset
- **Timeout Exceeded**: Terminate session and reallocate work
- **Invalid Config**: Reject with helpful error message

### Performance Considerations
- Session launch time: <5 seconds per session (parallel startup)
- Health check overhead: <50 ms per session
- Memory per session: ~20–50 MB (task-dependent)
- Max concurrent sessions: 5 (hard limit, prevents token exhaustion)

### Related Skills
- `sentry-dashboard`: Displays session cards and status
- `cost-analyzer`: Tracks tokens per session
- `panic-button`: Coordinates session shutdown during revert

---

## Panic Button Skill

**Location**: `skills/panic-button/SKILL.md`

### Summary
Atomic revert of all AI-made changes across all sessions using git snapshots and file backups.

### When to Use
- Claude generated unexpected or harmful code
- User wants to undo all changes from last N minutes
- Multi-session experiment went wrong
- Recovering from rouge agent behavior
- Safety net before high-risk operations

### Example Usage
```bash
/sentry panic --revert-minutes 5
/sentry panic --revert-to commit-hash
/sentry panic --show-changelog
/sentry panic --undo-the-undo
```

### Capabilities
- **Git Revert**: Roll back commits made in last N minutes
- **File Restore**: Revert file system changes not yet committed
- **Changelog**: Show exactly what was reverted
- **Undo-the-Undo**: Re-apply reverted changes within 60 seconds
- **Multi-Session Coordination**: Revert across all active sessions
- **Confirmation Dialog**: Require approval for large reverts (>10 files)

### Implementation Details

**Revert Strategy**:

1. **Git-Tracked Changes**:
   ```bash
   git log --since="N minutes ago" --oneline
   git revert <commit-hash>  # For each commit in range
   ```

2. **Uncommitted Changes**:
   ```bash
   git diff HEAD > /tmp/uncommitted.patch
   git checkout -- .
   ```

3. **Untracked Files**:
   - Delete any files created in last N minutes
   - (Compare against `.gitignore` to avoid deleting build artifacts)

**File Backup Strategy**:
- Backup directory: `~/.sentry/backups/`
- Backup on every Claude approval: tar + gzip project directory
- Retention: Last 10 backups (auto-cleanup oldest)
- Restore on panic: Compare backup against current state

**Changelog**:
```json
{
  "revert_id": "revert-2024-04-16-14-53",
  "reverted_at": "2024-04-16T14:53:48Z",
  "reason": "user-panic",
  "minutes_reverted": 5,
  "sessions_affected": ["backend", "frontend"],
  "changes_reverted": {
    "commits": 3,
    "files_modified": 7,
    "lines_deleted": 245,
    "lines_added": 0
  },
  "details": [
    { "type": "commit", "sha": "abc123...", "message": "Add authentication" },
    { "type": "file", "path": "src/db.ts", "action": "delete", "lines": 50 }
  ]
}
```

### Error Handling
- **Git not initialized**: Abort with error; offer manual restore from backup
- **Git history missing**: Fall back to file backup restore
- **Backup corrupted**: Show error and guide user to manual git checkout
- **Partial revert failure**: Rollback the rollback to maintain consistency
- **User cancels**: Abort safely without partial changes

### Performance Considerations
- Revert time: <10 seconds typical (git operations + file I/O)
- Backup size: ~10 MB per snapshot (compressed)
- Storage: <1 GB for 10 backups
- Changelog generation: <500 ms

### Related Skills
- `session-orchestrator`: Pauses all sessions during revert
- `sentry-dashboard`: Shows confirmation dialog
- `cost-analyzer`: Refunds tokens for reverted operations (optional)

---

## Remote Approval Skill

**Location**: `skills/remote-approval/SKILL.md`

### Summary
Mobile/wearable push notifications for Claude approvals when user is away from desk.

### When to Use
- User needs to approve Claude plan while away
- Wearable device integration desired
- Asynchronous approval workflow
- Time-critical decisions (10-second window)

### Example Usage
```bash
/sentry remote-approval setup --device apple-watch
/sentry remote-approval status
/sentry remote-approval test --message "Test approval prompt"
```

### Capabilities
- **Push Notifications**: Send to phone/watch via Firebase
- **Time-Limited Approvals**: 60-second window (configurable)
- **Tap Response**: Quick approve/reject from wearable
- **SMS Fallback**: Text-based approval codes if push fails
- **Notification Encryption**: Secure payload transit
- **Response History**: Log all remote approvals

### Implementation Details

**Notification Flow**:
```
Claude Ready to Act
    ↓
Sentry Server (create approval token)
    ↓
Firebase Cloud Messaging
    ↓
User's Device (phone/watch)
    ↓
[User taps "Approve"]
    ↓
Sentry Server (process response)
    ↓
Claude Resumes Execution
```

**Payload**:
```json
{
  "approval_id": "approval-2024-04-16-14-53-abc123",
  "session_id": "backend",
  "action": "Create database migration",
  "expires_at": "2024-04-16T14:54:48Z",
  "approve_url": "https://sentry.local/approve/abc123",
  "reject_url": "https://sentry.local/reject/abc123"
}
```

**SMS Fallback**:
- Generate 6-digit code
- Send via Twilio API
- User replies: `SENTRY APPROVE 123456` or `SENTRY REJECT 123456`
- Timeout: 60 seconds (same as push)

**Storage**:
- Database: `pending_approvals` table
- Columns: approval_id, session_id, created_at, expires_at, response, response_at
- Retention: 30 days

### Error Handling
- **Firebase unavailable**: Fall back to SMS (requires phone number config)
- **Timeout (no response)**: Auto-reject with reason "approval expired"
- **Invalid response token**: Log and ignore; timeout still applies
- **Network error**: Retry up to 3 times with exponential backoff
- **User offline**: Show error; keep approval pending until timeout

### Performance Considerations
- Notification delivery: <5 seconds typical
- Round-trip latency: <10 seconds (push + response + processing)
- Timeout accuracy: ±1 second
- SMS fallback latency: 5–20 seconds (carrier-dependent)

### Related Skills
- `approval-gate`: Triggered by approval gate workflow
- `sentry-dashboard`: Show approval status in sidebar
- `cost-analyzer`: Log approval time for metrics

---

## Summary Table

| Skill | Purpose | Trigger | Max Latency |
|-------|---------|---------|------------|
| Sentry Dashboard | UI overlay | Manual | N/A |
| Token Bouncer | Prompt optimization | Auto (>2K tokens) | 5 sec |
| Cost Analyzer | Token tracking | Auto (every 2 sec) | 500 ms |
| Session Orchestrator | Multi-session management | Manual or auto | <5 sec |
| Panic Button | Atomic revert | Manual (explicit) | <10 sec |
| Remote Approval | Mobile approvals | Auto (if away) | <5 sec |

---

## Adding Custom Skills

To add a new skill to Sentry:

1. Create `skills/<skill-name>/SKILL.md`
2. Follow the template above
3. Implement logic in `src/core/<SkillName>.ts`
4. Add tests in `tests/unit/<SkillName>.test.ts`
5. Reference in workflows as needed
6. Update this reference document

See [BEST_PRACTICES.md](./BEST_PRACTICES.md#skill-file-structure) for detailed guidelines.

