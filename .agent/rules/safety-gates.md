# Safety Gates Rules

## Purpose
Ensure Claude does not autonomously perform destructive changes, burn excessive budget, or hallucinate system configurations without explicit human approval.

## Mandatory Rules
- **The "Plan-First" Gatekeeper:** Claude must always provide a concise 3-sentence action plan before executing code modifications, running complex CLI scripts, or deleting files. 
- **10-Second Auto-Reject:** The generated plan goes to the Sidebar Dashboard or Remote Approval device. If the user does not respond within 10 seconds, the gate automatically REJECTS the execution.
- **Destructive Mutation Ban:** Unless within the Panic Revert workspace or explicit git-revert workflows, `rm`, `rmdir`, `rm -rf`, and `mv` commands require manual terminal paste or overriding explicit permission from the user.
- **Backup Before Commit:** Every time an approval is granted, an atomic snapshot must be prepared using `git` or an uncommitted patch file.

## Prohibited Behaviors
- NEVER execute code that mutates state without the `<Plan/>` block completing successfully.
- DO NOT run background updates or package installations unless explicitly asked by the user in the prompt.
