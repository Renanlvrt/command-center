# Claude Sentry: Product Requirements Document

## Executive Summary

**Claude Sentry** is a persistent, translucent desktop orchestration overlay designed to manage multiple Claude Code sessions simultaneously while optimizing token usage and reducing cognitive load. It functions as a "Command Center" that stays visible at all times, processing decisions locally before invoking expensive Claude operations.

## Problem Statement

- **Terminal Fatigue**: Switching between terminal windows disrupts development flow
- **Token Waste**: Claude processes context that local LLMs could handle efficiently
- **No Multi-Session Oversight**: Managing multiple Claude agents is chaotic and untracked
- **Reactive Approvals**: Permission prompts require manual intervention at the terminal
- **Token Blindness**: No visibility into spending or optimization opportunities

## Vision

Transform Claude from a "distraction in a terminal" into a "background utility" that operates seamlessly without leaving your primary workflow.

---

## Core Features

### 1. The "Ghost" Interface
**Persistent Sidebar Overlay**
- Vertical widget occupying ~1/6th of screen width (right-side locked)
- Always-on-top, visible over any application (Word, browser, etc.)
- Default 80% opacity with adjustable transparency
- Instantly minimize/maximize via dock button or global hotkey (Ctrl+Shift+S)
- Dark/light theme toggle
- Responsive touch-friendly controls for remote approval

### 2. The Token-Saving "Bouncer" (Local LLM Layer)
**Local-First Proxy for Token Optimization**
- Integrates Mistral/Gemini local model for preprocessing
- **Image parsing**: Convert screenshots → optimized Markdown
- **Document summarization**: Extract key context from large files
- **Prompt refinement**: Normalize user intent before Claude invocation
- **Plan-First Gatekeeper**: Claude presents 3-sentence plans; proceeds auto-approve in 10s
- Cost calculator: Estimates token cost before execution

### 3. Multi-Session Orchestration
**Parallel Agent Dashboard**
- Real-time panel showing all active Claude sessions (Backend, Frontend, Docs, etc.)
- Individual session cards with:
  - Agent name and current task
  - Progress bar (% completion)
  - Token usage meter
  - Health indicator (CPU, memory, latency)
  - Quick pause/resume/terminate buttons
- Unified console output stream (toggleable per session)
- Session grouping by project or role

### 4. Session Health Monitor
**Lag Tracker & Memory Management**
- Real-time detection of:
  - Memory leaks (trending memory usage)
  - High latency (response time > 5s)
  - Token rate anomalies
- Auto-alert when session needs refresh
- One-click session reset or fork
- Memory usage timeline chart

### 5. Remote Approval & Notifications
**"Wrist-Approve" System**
- Push notifications to mobile/wearable when Claude hits permission prompts
- Notification contains:
  - Session name and current action
  - Approval/rejection buttons
  - One-minute timeout before auto-deny
- Ability to reply "Yes", "Proceed", or "Cancel" from phone/watch
- Fallback to text-based approval codes

### 6. Analytics & Token Odometer
**Real-Time Cost Tracking**
- Live dashboard showing:
  - Tokens per session (input/output breakdown)
  - Dollar spend (update API rates automatically)
  - Cost trend over time (daily/weekly/monthly)
  - Cost per session ranking
  - Projected monthly spend
- Historical charts and export (CSV/JSON)
- Budget alerts (warn at 80%, 100% of daily/monthly budget)
- Token efficiency metrics (tokens per completed task)

### 7. The Panic Button
**Atomic Revert System**
- One-click revert of all AI-made changes across all sessions in last N minutes
- Integrates with git to roll back commits, file changes
- Changelog showing exactly what was reverted
- Undo-the-undo (reapply reverted changes) if reversal was incorrect
- Safety: Requires confirmation for >10 modified files

---

## Non-Functional Requirements

| Requirement | Target | Justification |
|-------------|--------|---------------|
| Startup Time | <2 seconds | Always-on-top must feel instant |
| Memory Footprint | <250 MB | Should not slow primary work |
| Latency to Notification | <5 seconds | Real-time responsiveness |
| Session Limit | 5 simultaneous | Token/memory efficiency |
| Dark Mode | Native | Reduce eye strain; professional appearance |
| Cross-Platform | Windows, macOS, Linux | Developer accessibility |

---

## User Workflows

### Workflow 1: Daily Multi-Project Development
1. **Morning Start**: Open Sentry, which auto-launches 3 Claude sessions (Backend, Frontend, Docs)
2. **Work in IDE**: Primary IDE occupies 5/6 of screen; Sentry sidebar always visible
3. **Async Approvals**: While typing code, receive notification on phone to approve a PR format decision
4. **Real-Time Monitoring**: Glance at Sentry to see token spend (current: $2.47 today), all 3 sessions healthy
5. **Quick Context Switch**: Click session tab in Sentry to see what Backend agent is working on
6. **End of Day**: Review cost report; adjust instructions for next day to reduce token waste

### Workflow 2: High-Risk Code Generation with Safety Net
1. **Task Briefing**: Write comprehensive prompt in Sentry
2. **Local Bouncer**: Mistral summarizes prompt; suggests optimizations
3. **Plan Review**: Claude presents 3-sentence plan; user reviews in 10 seconds
4. **Approval**: Click "Proceed" (or hotkey) to let Claude execute
5. **Real-Time Monitoring**: Watch progress bar fill; see generated code in sidebar preview
6. **Panic Safety**: If Claude generates unexpected code, hit Panic Button to revert (including git commits)

### Workflow 3: Phone-Based Remote Approval
1. **Away from Desk**: On coffee break, receive Sentry notification on Apple Watch
2. **Notification Shows**: "Backend Agent: Format database schema? (Yes/No) [Timeout: 45s]"
3. **Tap Response**: Press "Yes" on watch
4. **System Updates**: Sidebar updates in real-time showing approval received and task resuming
5. **Return to Desk**: Full session history and outputs visible in Sentry

---

## Technical Architecture

### Components

```
┌─ Claude Sentry (Desktop App)
│  ├─ Sidebar UI (Electron/Tauri)
│  ├─ Local LLM Bouncer (Mistral/Gemini)
│  ├─ Session Orchestrator (manages N Claude instances)
│  ├─ Token Analytics Engine
│  ├─ Git/File Watcher (for Panic Button)
│  ├─ Mobile Push Gateway (Firebase/OneSignal)
│  └─ Local SQLite DB (sessions, costs, history)
│
├─ Backend API (optional, for mobile approval)
│  ├─ Session state sync
│  ├─ Approval endpoint
│  └─ Cost reporting
│
└─ Mobile App (companion)
   ├─ Notification receiver
   ├─ Approval UI
   └─ Cost dashboard view
```

### Tech Stack

| Layer | Tech | Rationale |
|-------|------|-----------|
| **Desktop UI** | Electron or Tauri | Cross-platform, always-on-top |
| **Local LLM** | Ollama (Mistral) or local Gemini | Fast, private, no API calls |
| **Claude API** | Official Claude SDK (multi-session) | Reliable, battle-tested |
| **Database** | SQLite (local) + optional backend | Lightweight, no external deps |
| **Mobile** | React Native / Flutter | Cross-platform notifications |
| **IPC** | HTTP localhost / WebSocket | Session orchestration |

---

## Success Metrics

| Metric | Target | How Measured |
|--------|--------|-------------|
| **Token Savings** | 30% reduction in wasted tokens | Compare spend before/after |
| **Flow Preservation** | 80% of work uninterrupted by modal dialogs | User surveys + event logging |
| **Remote Approval Rate** | 50% of approvals via mobile | Analytics dashboard |
| **Mean Session Duration** | 45+ minutes without refresh | Session health metrics |
| **Daily Spend Awareness** | User can name 3-day cost trend | Surveys + UI testing |

---

## Phased Rollout

### Phase 1: MVP (Weeks 1-4)
- [x] Persistent sidebar UI (Electron)
- [x] Single Claude session orchestration
- [x] Token counter + cost display (basic)
- [x] Session health monitor
- [x] Hotkey to minimize/maximize

### Phase 2: Token Optimization (Weeks 5-8)
- [x] Local LLM Bouncer integration
- [x] Image parsing and document summarization
- [x] Prompt refinement pipeline
- [x] Plan-First Gatekeeper (3-sentence review)

### Phase 3: Multi-Session & Notifications (Weeks 9-12)
- [x] Multi-session dashboard (5 simultaneous)
- [x] Mobile push notifications
- [x] Remote approval endpoint
- [x] Session grouping by project

### Phase 4: Safety & Analytics (Weeks 13-16)
- [x] Panic Button (git-aware revert)
- [x] Comprehensive cost analytics + export
- [x] Budget alerts
- [x] Session history replay

### Phase 5: Polish & Scaling (Weeks 17-20)
- [x] Dark/light theme
- [x] Settings panel (hotkeys, transparency, budget)
- [x] Onboarding tutorial
- [x] Beta testing with 50 users

---

## Constraints & Assumptions

- **API Key Management**: Claude API key stored securely in OS keychain
- **Network**: Requires internet for Claude API (local LLM runs offline)
- **Hardware**: Minimum 4 GB RAM, multicore CPU (for local LLM + multiple Claude sessions)
- **Claude Sessions**: Max 5 simultaneous to avoid token exhaustion
- **Auto-Approval Window**: 10 seconds is non-negotiable (prevents runaway costs)

---

## Success Criteria for Each Phase

**Phase 1 Complete**: User can launch Sentry, it stays visible, shows token count for one session.

**Phase 2 Complete**: User writes a prompt; Mistral refines it; Claude presents plan; user approves in <10s.

**Phase 3 Complete**: User manages 3+ sessions from sidebar; receives phone notification to approve decision; responds from Apple Watch.

**Phase 4 Complete**: After Claude generates bad code, user hits Panic Button; all changes revert (git commits + file system); full audit log shown.

**Phase 5 Complete**: 50 beta users report >25% token savings; 80%+ find Sentry essential to daily workflow.

---

## Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Local LLM too slow** | Bouncer becomes bottleneck | Pre-cache Mistral; cache results aggressively |
| **API rate limits** | Multiple sessions hit quota | Token queuing; backpressure management |
| **Panic Button fails** | Irreversible AI damage | Git snapshots before every approval; manual restore guide |
| **Mobile push fails** | User can't approve remotely | Fallback to SMS codes; in-app backup queue |
| **Privacy concerns** | Mistrust of data storage | All data stays local; publish privacy policy; open-source audit |

---

## Open Questions for Stakeholder Review

1. Should Sentry support language-specific agents (e.g., specialized Python agent)?
2. Is phone-based approval important for MVP, or defer to Phase 3?
3. Should the Panic Button require VC integration (revert to last "safe" checkpoint), or just git?
4. What's the max session count before we recommend a second Sentry instance?

---

## Appendix

### A. Terminology

- **Session**: A single Claude Code instance (e.g., Backend Agent, Docs Researcher)
- **Bouncer**: Local LLM (Mistral/Gemini) that preprocesses prompts before Claude
- **Plan-First Gatekeeper**: Auto-approve mechanism; Claude plans first, user has 10 seconds to reject
- **Odometer**: Real-time token/cost dashboard
- **Panic Button**: Atomic revert of all AI-made changes

### B. Reference: Existing Similar Tools

- **Claude Desktop**: Single session, no orchestration
- **Cursor Multi-Tab**: Sidebar, but not persistent across apps
- **GitHub Copilot Sidebar**: Good UX, but limited to IDE
- **Claude Sentry** (this): Persistent across all apps + token optimization

