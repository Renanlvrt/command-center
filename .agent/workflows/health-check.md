# Health Check Workflow

## Trigger
`Every 5s interval on active sessions`

## Steps
1. **Collector**: Query `active_processes` per `session_id` tracing metrics such as CPU%, memory `VmRSS`, and Claude response latency delays.
2. **Trend Analytics**: Store in the short-term 5-min overlapping window. Run regression logic for steep linear growths (e.g. >10MB/min memory climb over 5 minutes) which implies memory leakage loops.
3. **Rate Limits**: Measure input tokens dynamically to check anomaly rate spikes natively (API throttling incoming). 
4. **Action Router**:
    - **Healthy**: Log as Green.
    - **Warning**: High latency log or API threshold. Log as Yellow.
    - **Critical Error/Leak**: Memory climbing too fast or unresponsiveness > 15s. Log as Red. Prompt to restart the worker via `session-orchestrator`.

## Success Condition
`Health table synced, Dashboard LEDs modified.`

## Timeout
`5 seconds (Non Blocking Thread)`

## Fallback
`Fail-safe default states onto Yellow/Warn if metrics retrieval yields missing values.`
