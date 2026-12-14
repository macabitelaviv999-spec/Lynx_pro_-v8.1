# LYNX PRO Iron Rules

- Commit `package-lock.json` whenever dependencies change. CI and Vercel must install the same pinned dependency versions.
- Gate sensitive payment, Payoneer, SMS-provider, and webhook integrations behind Vercel Environment Variables such as `ENABLE_PAYMENTS`, `ENABLE_SMS`, and `ENABLE_WEBHOOKS`. Treat an unset flag as disabled and fail safely. User-initiated native SMS links may remain available offline; they must not invoke a paid/provider integration while its flag is off.
- A disabled or unavailable feature-flag endpoint must not throw at runtime or interfere with offline operation, including IndexedDB-backed receipts and queues. Client-side flags are kill switches, not authorization; enforce authorization and payment validation server-side.
- Keep optional integrations inactive until explicitly configured. In particular, error reporting must remain a no-op until `SENTRY_DSN` is set and must not send secrets or customer data.
