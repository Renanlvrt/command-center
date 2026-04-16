# Sentry Dashboard Skill

Controls the persistent sidebar UI. It offers an orchestration logic to manage the always-on interface hovering on 1/6th of the user's screen.

## Capabilities
- Displays persistent overlay.
- Handles hotkeys (`Ctrl+Shift+S`).
- Adjusts theme options (`dark`, `light`) and transparency.

## When to use
Whenever the user wishes to inspect the runtime metrics of sessions (CPU, memory, Claude loops) visually without writing shell output strings.

## Example Usage
`/sentry dashboard --show`
`/sentry dashboard --theme dark`
`/sentry dashboard --opacity 0.75`
