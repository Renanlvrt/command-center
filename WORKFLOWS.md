# Claude Sentry: Workflows Reference

This document provides detailed documentation for Claude Sentry workflows. Workflows are orchestrated sequences of steps that coordinate multiple skills and system components to achieve complex tasks.

---

## Workflow: Session Launch

**File**: `workflows/session-launch.md`

### Overview
Initializes multiple Claude sessions in parallel when Sentry starts or user requests new session cluster.

### Trigger Events
- Sentry application starts
- User clicks "Launch Sessions" button
- User invokes `/sentry orchestrator launch`
- Scheduled job (periodic re-initialization)

### Prerequisites
- Claude API key available in OS keychain
- Local LLM (Mistral) running on localhost:11434 (or cloud fallback available)
- SQLite database initialized
- Network connectivity to API endpoints

### Steps

1. **Validate Configuration**
   - Read `.agent/agents/*.toml` files
   - Parse session IDs and config per session
   - Verify max 5 sessions requested
   - If validation fails: Error and exit

2. **Prepare Environment**
   - Create database tables if missing (migrations)
   - Initialize session state: `state = LAUNCHING`
   - Reserve tokens and budget per session
   - Create temp directories for session artifacts

3. **Initialize Local LLM Bouncer**
   - Check if local Mistral running on localhost:11434
   - If unavailable: Flag for cloud fallback (Gemini)
   - Load model into memory (~500 MB)
   - Test with simple inference request
   - Cache warmup (load common prompts)

4. **Launch Claude Sessions (Parallel)**
   ```
   For each session_id:
     - Authenticate with Claude API using API key
     - Create session object with unique ID
     - Set session state = READY
     - Start health monitoring thread
     - Log session creation to database
   ```
   - Wait for all sessions to reach READY state (timeout: 30s)
   - If any session fails: Rollback all and error

5. **Display Session Cards**
   - Render each session as card in Sentry dashboard
   - Show session name, status, placeholder for metrics
   - Enable quick controls (pause, resume, inspect)

6. **Start Background Monitors**
   - Health monitor: CPU, memory, latency (interval: 5s)
   - Token accumulator: Track tokens per session
   - Cost calculator: Update running total every 2s
   - Session watcher: Detect crashes or hangs

7. **Ready Signal**
   - Update dashboard: "All sessions ready"
   - Log success to audit trail
   - Return control to user

### Success Condition
- All N sessions initialized and responsive
- Dashboard displays all session cards
- Background monitors active and reporting data
- First health check returns valid metrics

### Timeout
30 seconds total (per session: 6 seconds, parallelized)

### Failure Handling

| Failure Point | Handling |
|---------------|----------|
| Config invalid | Show error dialog; suggest valid config |
| API auth fails | Check keychain; prompt user to re-enter key |
| Session creation fails | Retry up to 3 times; if persistent, fall back to single session |
| Local LLM unavailable | Switch to cloud fallback (Gemini) with warning |
| Database init fails | Use in-memory state; warn user data won't persist |
| Timeout exceeded | Terminate partial sessions; show error with retry option |

### Outputs
- Array of initialized `Session` objects
- SQLite records for tracking
- Dashboard display updated
- Log entry in audit trail

### Related Workflows
- `approval-gate`: Follows after sessions ready
- `health-check`: Runs in parallel during sessions
- `panic-revert`: May terminate sessions during revert

### Example Timeline

```
00:00 - Session launch initiated
00:02 - Config validated, bouncer loaded
00:05 - All 3 sessions authenticated
00:08 - Monitors started, health check running
00:10 - Dashboard ready
```

---

## Workflow: Approval Gate

**File**: `workflows/approval-gate.md`

### Overview
Claude presents a 3-sentence plan; user has 10 seconds to approve or auto-reject prevents runaway costs.

### Trigger Events
- Claude session ready to execute action
- Plan document created by Claude
- User has not explicitly disabled approval gate
- Action would consume >100 tokens

### Prerequisites
- Claude has generated a plan (3 sentences max)
- Sentry dashboard open or remote approval available
- User present (or remote approval device configured)

### Steps

1. **Plan Validation**
   - Extract plan text from Claude response
   - Count sentences (split by `.`, `!`, `?`)
   - If >3 sentences: Request Claude condense to 3
   - Validate plan is >10 chars (non-trivial)
   - If invalid: Loop back to validation

2. **Display Approval Dialog**
   - Show in Sentry sidebar with countdown timer
   - Format: 
     ```
     Plan for Review:
     [Plan text]
     
     ☐ Approve  ☐ Reject  [10]  ← Countdown
     ```
   - Make buttons large and easy to tap/click

3. **Start 10-Second Countdown**
   - Timer decrements every 1 second
   - Update display in real-time
   - Lock buttons after 10 seconds

4. **Wait for User Input**
   - Option A: User clicks "Approve" (resume immediately)
   - Option B: User clicks "Reject" (log reason, suggest alternative)
   - Option C: Timeout (10s elapsed → AUTO_REJECT)

5. **Process User Choice**
   - If Approved:
     - Log approval to audit trail
     - Resume Claude execution
     - Continue workflow
   - If Rejected:
     - Log rejection reason
     - Ask Claude to revise plan
     - Loop back to step 1 (new plan for review)
   - If Timeout:
     - Log as AUTO_REJECT (safety measure)
     - Pause session with reason "Approval gate timeout"
     - Notify user via sidebar

6. **Metadata Recording**
   - Record to database:
     - approval_id (UUID)
     - session_id
     - plan_text
     - approval_choice (APPROVED | REJECTED | AUTO_REJECT)
     - approval_duration_seconds
     - timestamp

### Success Condition
- User approved plan within 10 seconds OR
- User explicitly rejected (plan revised) OR
- Auto-reject triggered (plan abandoned)

### Timeout
10 seconds (non-negotiable, hard limit)

### Failure Handling

| Failure | Handling |
|---------|----------|
| Plan text missing | Error; ask Claude to regenerate |
| Plan invalid (>3 sentences) | Ask Claude to condense; loop back |
| Timer malfunction | Default to AUTO_REJECT |
| User interaction missed | AUTO_REJECT after 10s |
| Network error (remote approval) | Fall back to local approval |

### Outputs
- Approval record in database
- Resume/pause signal to Claude session
- Log entry with metadata

### Related Workflows
- `session-launch`: Must complete before approval-gate
- `remote-approval`: Used if user away from desk
- `cost-report`: Analyzes approval patterns

### User Experience Example

```
User is typing code in IDE (Sentry visible on right sidebar)

[Sentry sidebar]
Plan for Review:
"Create a new database table for users 
 with standard columns (id, email, created_at). 
 Then run migrations in dev environment."

[Approve] [Reject]  [10]

← User glances and clicks [Approve] in 3 seconds

Claude resumes and executes the plan. User never left IDE.
```

---

## Workflow: Panic Revert

**File**: `workflows/panic-revert.md`

### Overview
User hits Panic Button; all AI-made changes in last N minutes are atomically reverted.

### Trigger Events
- User clicks "Panic Button" in Sentry (explicit)
- User presses hotkey (Ctrl+Shift+P default)
- User types `/sentry panic`

### Prerequisites
- Git repository initialized
- Backup directory available (`~/.sentry/backups/`)
- Session state saved (uncommitted changes OK)

### Steps

1. **Confirmation Dialog**
   - Show changes to be reverted (file count, line count)
   - If >10 files affected: Require explicit confirmation
   - If <10 files: Auto-confirm but show summary
   - Timeout: 5 seconds (abort if no response)

2. **Calculate Revert Scope**
   - Determine target: last N minutes (default: 5)
   - Query git log for commits in timeframe
   - List all modified files (git + untracked)
   - Estimate impact (lines deleted, files affected)

3. **Git Revert**
   ```bash
   git log --since="N minutes ago" --oneline
   # For each commit in reverse chronological order:
   git revert <commit-sha> --no-edit
   ```
   - If merge commit: Use `git revert -m 1` to revert first parent
   - If conflicts: Auto-resolve where possible; prompt user for complex cases

4. **Restore Untracked/Uncommitted**
   - Restore files from backup OR latest git state
   - Delete any new untracked files created in timeframe
   - Run `git clean -fd` to remove build artifacts

5. **Validate Revert**
   - Git diff check: Ensure changes reverted
   - Syntax check: Run linter/compiler (quick pass)
   - If validation fails: Offer rollback ("Undo the Undo")

6. **Log Changelog**
   ```json
   {
     "revert_id": "revert-2024-04-16-14-53",
     "timestamp": "2024-04-16T14:53:48Z",
     "user": "current-user",
     "minutes_reverted": 5,
     "affected_sessions": ["backend", "frontend"],
     "git_commits_reverted": 3,
     "files_modified": 7,
     "lines_deleted": 245,
     "details": [...]
   }
   ```

7. **Pause Sessions**
   - Pause all active Claude sessions
   - Notify user via sidebar: "All sessions paused. Review changes, then resume manually."
   - Provide `Resume Sessions` button

8. **Show Summary**
   - Display changelog with file list
   - Link to git diff for inspection
   - Offer "Undo the Undo" option (60-second window)

### Success Condition
- All changes reverted (git log clean)
- Workspace matches last pre-panic state
- Changelog recorded
- Sessions paused
- User notified

### Timeout
<10 seconds (git operations)

### Failure Handling

| Failure | Handling |
|---------|----------|
| Git not initialized | Abort with error; guide to manual restore |
| Git history missing | Restore from backup (~/.sentry/backups/) |
| Merge conflict | Prompt user for manual resolution |
| Backup corrupted | Show error; suggest manual `git checkout HEAD~3` |
| Session pause fails | Force-terminate sessions; warn user |

### Outputs
- Reverted git state (new commit: "Revert panic")
- Updated file system
- Changelog record in database
- Paused sessions

### Related Workflows
- `session-orchestrator`: Coordinates session pause
- `sentry-dashboard`: Shows confirmation + results
- `cost-analyzer`: Refunds tokens from reverted work (optional)

### Example Scenario

```
User is working with 3 Claude sessions (Backend, Frontend, Docs)
Backend agent accidentally deletes a critical migration file
User notices in Sentry and hits PANIC BUTTON

[Confirmation Dialog]
This will revert 5 minutes of changes:
- 3 commits
- 7 files modified
- 245 lines deleted
- Sessions: Backend, Frontend, Docs

[Confirm Revert] [Cancel]  ← User clicks Confirm

[Processing...]

[Revert Complete]
✓ All changes reverted
✓ 3 sessions paused
✓ File system restored

[Show Changelog] [Undo the Undo (60s)]
```

---

## Workflow: Cost Report

**File**: `workflows/cost-report.md`

### Overview
Daily cost summary, budget alerts, and anomaly detection.

### Trigger Events
- Daily scheduled job (default: 6 PM)
- User requests `/sentry cost today`
- Budget threshold reached
- Manual report export

### Prerequisites
- Cost data in SQLite database
- API pricing rates cached
- Budget thresholds configured

### Steps

1. **Fetch Cost Data**
   - Query database: all tokens since start of day (00:00 UTC)
   - For each session: sum(input_tokens) + sum(output_tokens)
   - Calculate cost using current API rates

2. **Calculate Metrics**
   ```
   total_cost_usd = (input_tokens × input_rate) + (output_tokens × output_rate)
   cost_per_session = {session_id: cost_usd}
   average_cost_per_task = total_cost / session_count
   ```

3. **Check Budget Status**
   - Read user's daily budget threshold (default: $25)
   - If total_cost > 80% threshold: Yellow warning
   - If total_cost > 100% threshold: Red alert
   - If total_cost > 110% threshold: Critical; pause new sessions

4. **Generate Projections**
   - Estimate month-end cost: (daily_cost × 20 working days)
   - Estimate week-end cost: (daily_cost × 5)
   - Compare against monthly budget

5. **Detect Anomalies**
   - Compare current spend vs. 7-day average
   - If deviation >30%: Flag as anomaly
   - List contributing factors (e.g., unusually long session)
   - Suggest optimizations

6. **Format Report**
   ```
   📊 Claude Sentry Cost Report
   Date: 2024-04-16
   
   Today's Spend: $8.47
   Budget: $25.00 (33% used)
   
   By Session:
   - Backend: $5.20 (61%)
   - Frontend: $2.10 (25%)
   - Docs: $1.17 (14%)
   
   Trends:
   - 7-day average: $7.20/day
   - Current rate: +17.6% above average
   
   Projections:
   - Month-end: $169.40 (daily × 20)
   - Monthly budget: $500.00
   
   Anomalies:
   - Backend session has high token rate (25% above normal)
     → Suggestion: Review prompts for efficiency
   
   [View Details] [Export CSV] [Set Budget]
   ```

7. **Send Notifications**
   - If budget alert: Send Sentry notification + optional email
   - If anomaly: Sidebar warning with suggestions
   - Log to audit trail

8. **Store Report**
   - Save report to database: `daily_reports` table
   - Archive historical data (keep 90 days)

### Success Condition
- Report generated and displayed
- Budget alerts sent (if triggered)
- Metrics calculated correctly
- Data persisted to database

### Timeout
<30 seconds

### Failure Handling

| Failure | Handling |
|---------|----------|
| Pricing API unreachable | Use cached rates (warn user) |
| Database query fails | Use in-memory accumulation |
| Invalid budget config | Use default $25/day |
| Calculation overflow | Fall back to conservative estimate |

### Outputs
- Formatted report (text/JSON)
- Notifications (if alerts triggered)
- Database record
- Historical trend data

### Related Workflows
- `session-orchestrator`: Pauses sessions if critical budget exceeded
- `sentry-dashboard`: Displays cost odometer and report
- `remote-approval`: May trigger notifications

### Report Frequency

- **Daily**: Auto-generated at 6 PM (or custom time)
- **Weekly**: Every Monday at 9 AM (summary)
- **Monthly**: Every 1st of month (detailed analysis)
- **On-Demand**: User can request anytime via `/sentry cost`

---

## Workflow: Health Check

**File**: `workflows/health-check.md`

### Overview
Continuous monitoring of session health (memory, latency, token rate) with alerts and auto-recovery.

### Trigger Events
- Periodic (every 5 seconds per session)
- On session creation
- On anomaly detection
- Manual request via `/sentry health-check`

### Prerequisites
- Session initialized and active
- System metrics accessible
- Database connection available

### Steps

1. **Collect Metrics**
   - CPU usage: `ps aux | grep session-pid`
   - Memory usage: `cat /proc/[pid]/status | grep VmRSS`
   - Response latency: Measure last N API calls (N=10)
   - Token rate: Input/output tokens per second
   - Timestamp: Record collection time

2. **Analyze Trends**
   - Keep rolling window of last 60 samples (5 minutes)
   - Detect memory leak: Linear regression on memory trend
   - Detect latency spike: Compare to 5-minute average
   - Detect token anomaly: Compare to 1-day average

3. **Alert on Threshold Breach**
   ```
   Memory Leak: If memory trend increasing >10 MB/min for 5 min consecutive
   High Latency: If average response time >5 seconds
   Token Spike: If token rate >150% of baseline
   CPU Spike: If CPU usage >80%
   ```

4. **Log Metrics**
   - Store in database: `session_health` table
   - Columns: session_id, timestamp, cpu, memory, latency, token_rate, alert_level
   - Retention: 24 hours (auto-archive older)

5. **Trigger Auto-Recovery** (if applicable)
   - High Memory: Offer session reset or fork
   - High Latency: Check network; offer session restart
   - Token Spike: Investigate recent prompts; suggest optimizations

6. **Display Dashboard**
   - Update Sentry dashboard with real-time metrics
   - Visual indicators: Green (healthy), Yellow (warning), Red (critical)
   - Show trend sparklines (mini charts)

7. **Alert User**
   - If critical: Notification to user
   - If warning: Sidebar message (can dismiss)
   - If info: Just log (no notification)

### Success Condition
- All metrics collected and stored
- Alerts triggered appropriately
- Dashboard updated
- Trends analyzed

### Timeout
<5 seconds per session (must not block)

### Failure Handling

| Failure | Handling |
|---------|----------|
| Metrics unavailable | Mark session as "Unknown" status |
| Database write fails | Use in-memory cache; retry on next cycle |
| Invalid sample | Skip and use previous known value |

### Outputs
- Health record in database
- Dashboard update
- Alerts (if triggered)
- Trend data for analytics

### Related Workflows
- `session-orchestrator`: Coordinates auto-recovery
- `sentry-dashboard`: Displays health indicators
- `panic-revert`: May be triggered by critical health alert

---

## Workflow: Remote Approval

**File**: `workflows/remote-approval.md`

### Overview
Mobile/wearable approval flow for when user is away from desk.

### Trigger Events
- Claude ready to execute action
- User away from desk (auto-detect or explicit setting)
- `approval-gate` workflow needs remote capability

### Prerequisites
- User configured mobile device (phone/watch)
- Firebase Cloud Messaging set up
- Network connectivity to backend
- Approval token generation available

### Steps

1. **Check User Location** (optional)
   - If desktop active: Route to local approval (approval-gate)
   - If mobile lock screen on: Route to remote approval
   - Otherwise: Use primary approval channel (user preference)

2. **Generate Approval Request**
   - Create unique approval token (UUID)
   - Capture context:
     - Session name
     - Action description
     - Estimated tokens/cost
     - Expiration time (60 seconds)
   - Store in database: `pending_approvals` table

3. **Format Notification Payload**
   ```json
   {
     "approval_id": "approval-2024-04-16-14-53-abc123",
     "session": "Backend",
     "action": "Deploy migration to staging",
     "estimated_cost": "$0.15",
     "expires_at": "2024-04-16T14:54:48Z",
     "approve_link": "https://sentry.local/approve/abc123",
     "reject_link": "https://sentry.local/reject/abc123"
   }
   ```

4. **Send Push Notification**
   - Use Firebase Cloud Messaging API
   - Target user's primary device (phone/watch)
   - Set priority to HIGH (immediate delivery)
   - Include payload (approve/reject deep links)
   - Timeout: 60 seconds

5. **Fallback to SMS** (if push fails)
   - Generate 6-digit approval code
   - Send via Twilio: "SENTRY: Approve migration? Reply APPROVE 123456 or REJECT 123456"
   - Timeout: 60 seconds

6. **Wait for Response**
   - Poll database for response
   - Check Firebase for device response
   - Check SMS for text reply
   - Monitor timeout clock

7. **Process Response**
   - If Approved: Resume Claude execution
   - If Rejected: Log reason; ask Claude to revise
   - If Timeout: AUTO_REJECT (fail-safe)
   - Update approval record with response

8. **Cleanup**
   - Delete approval token after response/timeout
   - Log to audit trail
   - Update Sentry sidebar (if still open)

### Success Condition
- User responded within 60 seconds OR
- Timeout triggered cleanly
- Response recorded in database
- Session resumed or rejected appropriately

### Timeout
60 seconds (configurable 30–300s)

### Failure Handling

| Failure | Handling |
|---------|----------|
| Firebase unavailable | Fall back to SMS |
| SMS unavailable | Fall back to in-app fallback (if dashboard open) |
| All channels fail | AUTO_REJECT after timeout |
| Invalid response | Ignore; keep waiting until timeout |
| Approval token compromised | Auto-invalidate and request retry |

### Outputs
- Approval response in database
- Resume/pause signal to Claude
- Audit log entry
- Notification delivery status

### Related Workflows
- `approval-gate`: Delegates to remote-approval if needed
- `sentry-dashboard`: Shows approval status if open
- `cost-analyzer`: Logs approval metadata for trends

### Example User Experience

```
User on coffee break with Apple Watch

[Watch Notification]
"Sentry: Backend Agent"
"Deploy migration? $0.15"
[Approve] [Reject]

User taps [Approve]

[Watch Shows] "✓ Sent"

[Meanwhile, on Desktop]
[Sentry Sidebar]
✓ Approval received from watch
Claude Backend session resuming...
```

---

## Workflow Summary Table

| Workflow | Trigger | Duration | Trigger |
|----------|---------|----------|---------|
| Session Launch | App start or manual | 30s | Manual/scheduled |
| Approval Gate | Plan ready | 10s (max) | Auto |
| Panic Revert | User panic click | 10s | Manual (explicit) |
| Cost Report | Daily/on-demand | 30s | Scheduled/manual |
| Health Check | Every 5s per session | <5s | Continuous |
| Remote Approval | Plan needs approval (away) | 60s | Auto (context-aware) |

---

## Creating Custom Workflows

To add a new workflow to Sentry:

1. Create `workflows/<workflow-name>.md`
2. Follow template above
3. Define trigger events, steps, and success conditions
4. Implement in TypeScript under `src/workflows/`
5. Add tests in `tests/workflows/`
6. Update this reference document

See [BEST_PRACTICES.md](./BEST_PRACTICES.md#workflow-file-structure) for guidelines.

