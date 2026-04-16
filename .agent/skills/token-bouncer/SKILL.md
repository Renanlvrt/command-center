# Token Bouncer Skill

Local LLM preprocessing and prompt optimization agent intercept. Minimizes context window bloating in Anthropic endpoints.

## Capabilities
- Image-to-markdown extraction via local multimodal inference.
- Document/PDF chunking summarization.
- Prompt structural refactor algorithms (cost reduction without semantic degradation).

## When to use
Auto-invoked for large context inputs (>5kb). Also available implicitly.

## Example Usage
`/sentry bouncer optimize --input prompt.txt`
`/sentry bouncer parse-image --file screenshot.png`
