# Token Optimization Rules

## Purpose
Enforce strict token economy across all Claude Sentry sessions. This prevents runaway usage and maximizes the output-to-cost ratio.

## Mandatory Rules
- **Intercept Large Inputs:** Any prompt input exceeding 5 KB (e.g. image payloads or large documents) MUST be preprocessed by the local LLM (`token-bouncer`) before reaching Claude.
- **Aggressive Summarization:** Force the Bouncer to synthesize the context and extract key intents instead of allowing Claude to read unfiltered context.
- **Compression Default:** Keep the context window lean. Trim unnecessary back-and-forth and off-topic discussion from the history during compaction intervals.
- **Reject Verbose Plans:** The Bouncer must reject Claude plans containing more than 3 sentences. Claude must be concise. If Claude outputs a giant response, intercept it.
- **Cost Awareness Check:** Before spawning a subagent or requesting a complex MCP query, evaluate if the query could cost >$0.05. If so, request user approval even if automatic invocation is enabled.

## Prohibited Behaviors
- NEVER pass raw Base64 images directly to Claude. Use local vision preprocessing.
- DO NOT cache giant logs indefinitely. Rotate and summarize.
