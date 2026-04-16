/**
 * ARCHITECTURE.md - Claude Sentry System Design
 */

# Claude Sentry Architecture

## System Overview

```
┌─ Desktop Application (Electron)
│  ├─ Main Process (Node.js)
│  │  ├─ IPC Bridge (Electron IPC)
│  │  ├─ Local SQLite DB
│  │  ├─ Session Orchestrator
│  │  ├─ Token Counter + Cost Analyzer
│  │  ├─ Health Monitor
│  │  └─ Panic Button (Git integration)
│  │
│  └─ Renderer Process (React)
│     ├─ Sidebar UI (Tailwind CSS)
│     ├─ Session Cards
│     ├─ Cost Odometer
│     ├─ Approval Gate Dialog
│     └─ Settings Panel
│
├─ Local LLM (Ollama)
│  └─ Mistral 7B on localhost:11434
│
├─ Claude API (Cloud)
│  └─ Anthropic REST endpoints
│
├─ Mobile Companion (Firebase)
│  ├─ Push Notifications
│  ├─ Remote Approval Backend
│  └─ Approval Response Handler
│
└─ Local Storage
   ├─ ~/.sentry/sentry.db (SQLite)
   ├─ ~/.sentry/config.json
   ├─ ~/.sentry/logs/
   └─ ~/.sentry/backups/ (for Panic Button)
```

## Data Flow Architecture

### Session Launch Flow
```
User Requests Launch
    ↓
SessionOrchestrator.launch()
    ├─ Validate session count (max 5)
    ├─ Initialize Claude API sessions (parallel)
    ├─ Start health monitoring threads
    ├─ Write to SQLite (sessions table)
    └─ Update dashboard UI (React)
```

### Token Tracking Flow
```
Claude Session Processes Message
    ↓
ClaudeAPI receives tokens from response
    ↓
TokenCounter.recordTokens()
    ├─ Accumulate per-session counts
    ├─ Calculate cost (input * $0.003, output * $0.015)
    ├─ Write to SQLite (costs table)
    └─ Update real-time cost display
```

### Approval Gate Flow
```
Claude ready to execute
    ↓
Return plan (max 3 sentences)
    ↓
Dashboard displays plan + countdown
    ↓
Wait 10 seconds for user response
    ├─ If approved: Resume Claude
    ├─ If rejected: Ask Claude to revise
    └─ If timeout: Auto-reject (safety)
```

### Panic Button Flow
```
User clicks Panic Button
    ↓
Show confirmation dialog
    ↓
Revert git commits (last N minutes)
    ├─ git log --since="N minutes ago"
    ├─ git revert for each commit
    └─ git clean -fd
    ↓
Pause all sessions
    ↓
Show changelog + "Undo the Undo" option
```

## Database Schema

### sessions Table
```sql
id (PK)           - Unique session ID
name              - Display name
status            - IDLE|LAUNCHING|READY|ACTIVE|PAUSED|TERMINATING
created_at        - Timestamp
updated_at        - Last modified
input_tokens      - Cumulative input
output_tokens     - Cumulative output
total_cost        - Running total in USD
```

### session_health Table
```sql
id (PK)           - Auto-increment
session_id (FK)   - References sessions
cpu_percent       - CPU usage %
memory_mb         - Memory in MB
latency_ms        - API response time
token_rate        - Tokens/second
is_healthy        - Boolean
timestamp         - When recorded
```

### costs Table
```sql
id (PK)           - UUID
session_id (FK)   - References sessions
input_tokens      - Tokens for this message
output_tokens     - Tokens generated
cost_usd          - Calculated cost
timestamp         - When transaction occurred
```

### approvals Table
```sql
id (PK)           - UUID
session_id (FK)   - References sessions
plan_text         - Plan for review
created_at        - When created
expires_at        - 10 seconds later
response          - APPROVED|REJECTED|AUTO_REJECT
response_at       - When user responded
```

### audit_log Table
```sql
id (PK)           - UUID
event_type        - EVENT_TYPE_NAME
session_id (FK)   - Optional: which session
details           - JSON payload
timestamp         - When event occurred
```

## Component Architecture

### SessionOrchestrator
- **Responsibility**: Manage multiple Claude sessions
- **Key Methods**: launch(), pause(), resume(), terminate(), getActiveSessions()
- **Storage**: In-memory Map<string, Session>
- **Monitoring**: Health check threads per session

### TokenCounter
- **Responsibility**: Track and accumulate tokens + calculate costs
- **Key Methods**: recordTokens(), getSessionCost(), getTotalCost()
- **Storage**: In-memory Map<string, TokenCounts> + SQLite costs table
- **Pricing**: Updates daily from API

### HealthMonitor
- **Responsibility**: Detect memory leaks, latency spikes, token anomalies
- **Key Methods**: check(), getTrend(), getAlerts()
- **Storage**: SQLite session_health table (rolling 5-minute window)
- **Alerts**: Memory leak if >10 MB/min for 5 min consecutive

### LocalLMBouncer
- **Responsibility**: Preprocess prompts via local LLM
- **Key Methods**: optimizePrompt(), parseImage(), summarizeDoc()
- **Endpoint**: localhost:11434 (Ollama)
- **Fallback**: Cloud Gemini if local unavailable

### PanicButton
- **Responsibility**: Atomic revert of changes
- **Key Methods**: revert(), buildChangeLog(), undoTheUndo()
- **Git Integration**: git revert, git clean
- **Storage**: Backup snapshots in ~/.sentry/backups/

### CostAnalyzer
- **Responsibility**: Calculate costs, detect anomalies, send alerts
- **Key Methods**: getDailyReport(), checkBudget(), detectAnomalies()
- **Pricing**: Cached daily, updates from Anthropic pricing page
- **Alerts**: 50%, 80%, 100%, 110% of budget thresholds

## API Layer

### ClaudeAPI Wrapper
- **Endpoint**: https://api.anthropic.com/v1/
- **Auth**: Bearer token (Claude API key)
- **Methods**: createSession(), sendMessage(), getUsage()
- **Rate Limiting**: Implemented with exponential backoff

### OllamaAPI Wrapper
- **Endpoint**: http://localhost:11434
- **Methods**: invoke(), embeddings(), health()
- **Fallback**: Automatic switch to cloud if unavailable

### FirebaseAPI Wrapper (optional)
- **Endpoint**: Firebase Cloud Messaging
- **Methods**: sendNotification(), registerDevice()
- **Use Case**: Remote approval from mobile/wearable

## State Management

### In-Memory (Fast Access)
- Current sessions
- Active health checks
- Token accumulators
- Approval requests

### SQLite (Persistent)
- Session history
- Cost records
- Health trends
- Approval history
- Audit logs

### OS Keychain (Secure)
- Claude API key
- Mobile device tokens

## Performance Optimizations

### Database
- Indexes on session_id, timestamp, event_type
- 24-hour retention with auto-archive
- Batch writes for health metrics
- Connection pooling (sqlite3)

### UI
- React.memo for SessionCard components
- Virtual scrolling for long session lists
- Debounced cost updates (every 2 seconds)
- WebWorkers for heavy calculations

### API
- Request deduplication (cache identical requests)
- Circuit breaker for failing endpoints
- Exponential backoff on rate limits
- Timeout at 30 seconds

## Error Handling Strategy

### Critical Errors (halt execution)
- Session launch failure → Log and cleanup
- API key invalid → Prompt user to re-enter
- Database corruption → Restore from backup

### Recoverable Errors (retry)
- API rate limit → Exponential backoff
- Network timeout → Retry up to 3 times
- Local LLM unavailable → Fallback to cloud

### Graceful Degradation (continue)
- Metrics unavailable → Show "Unknown"
- Cost calculation failed → Use cached value
- Health check timeout → Mark as "Checking..."

## Security Considerations

- ✅ API keys stored in OS keychain (not files)
- ✅ No plaintext secrets in logs
- ✅ SQLite parameterized queries (prevent injection)
- ✅ Git commands isolated to project root only
- ✅ CORS restricted for remote approval endpoint
- ✅ Mobile push tokens encrypted at rest
- ✅ Audit log of all critical operations

## Scalability Limits

| Component | Limit | Reason |
|-----------|-------|--------|
| Concurrent Sessions | 5 | Token quota + memory |
| Session Health Checks | Every 5s | Reasonable polling interval |
| Cost Report Frequency | Daily | API pricing updates daily |
| Backup Retention | 10 snapshots | Storage constraints |
| Approval Timeout | 10 seconds | Non-negotiable cost safety |
| DB Query Timeout | 5 seconds | UI responsiveness |

## Testing Strategy

### Unit Tests
- SessionOrchestrator behavior
- TokenCounter calculations
- Formatter functions
- Validators

### Integration Tests
- SessionOrchestrator + ClaudeAPI mock
- TokenCounter + SQLite
- HealthMonitor trend detection

### E2E Tests
- Full user workflows (sidebar launch to cost report)
- Approval gate interactions
- Panic button revert

---

**Last Updated**: April 2024
**Maintainers**: Claude Sentry Team
