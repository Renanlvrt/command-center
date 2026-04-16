# Remote Approval Rules

## Purpose
Enable seamless away-from-desk approvals for Claude operations via encrypted notifications to mobile/wearable devices.

## Mandatory Rules
- **Context Fallback:** The Remote Approval trigger ONLY activates if the user has explicitly set their status to "away" OR if there is no desktop engagement for >3 minutes.
- **Secure Payload Generation:** Push events via Firebase Cloud Messaging must contain a secure, randomized `approval_id` with a hard expiration (TTL: 60s). Deep links (`approve_url`/`reject_url`) must be hashed.
- **Timeout Defaults:** The push notification has exactly 60 seconds to be answered. Upon a 60-second lapse, the action is automatically marked as `AUTO_REJECT`.
- **SMS Failover:** If FCM fails or is unconfigured, fail over to the Twilio SMS endpoint with a 6-digit confirmation structure: `SENTRY APPROVE 123456`.

## Prohibited Behaviors
- NEVER approve operations by default if the user is unreachable. 
- DO NOT expose raw code blocks or sensitive context in the push notification. Keep it to summaries (e.g. "Deploy migration to staging? Est: $0.15").
