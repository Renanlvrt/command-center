# Session Launch Workflow

## Trigger
`user-starts-sentry` OR `multi-session-request`

## Steps
1. **Validate Configuration**: Read session config from `.agent/agents/*.toml`
2. **Authenticate**: Validate Claude API keys in OS keychain.
3. **Initialize Bouncer**: Check local LLM (Mistral/Gemini) on localhost:11434. Initialize it with early warmup to serve parsing requests instantly.
4. **Launch Sessions**: Launch N (maximum 5) Claude sessions in parallel. Assign separate DB rows for their tokens tracking.
5. **UI Rendezvous**: Display session cards in the right-side Sentry UI overlay.
6. **Background Loop**: Start the health monitoring thread (`health-check.md`).

## Success Condition
`All sessions initialized and responsive`

## Timeout
`30 seconds`

## Fallback
`Display error and offer manual configuration layout.`
