# LYNX PRO Iron Rules

- Commit `package-lock.json` whenever dependencies change. CI and Vercel must install the same pinned dependency versions.
- Gate sensitive payment, Payoneer, SMS-provider, and webhook integrations behind Vercel Environment Variables such as `ENABLE_PAYMENTS`, `ENABLE_SMS`, and `ENABLE_WEBHOOKS`. Treat an unset flag as disabled and fail safely. User-initiated native SMS links may remain available offline; they must not invoke a paid/provider integration while its flag is off.
- A disabled or unavailable feature-flag endpoint must not throw at runtime or interfere with offline operation, including IndexedDB-backed receipts and queues. Client-side flags are kill switches, not authorization; enforce authorization and payment validation server-side.
- Keep optional integrations inactive until explicitly configured. In particular, error reporting must remain a no-op until `SENTRY_DSN` is set and must not send secrets or customer data.

## Required Release Workflow

- After every code change, save all intended modified files, validate the change, increment the visible app release version in `app.html` (for example, `v9.2` to `v9.3`), and bump the Service Worker `CACHE_NAME` in `sw.js` to the same release. Preserve `skipWaiting()` during installation and `clients.claim()` during activation. Keep release metadata such as `updates.json` and the health endpoint aligned when present. Do not change the structural sync/schema version unless the data protocol itself changes.
- Before staging, inspect `git status` and the diff. If all worktree changes are intentional for the current task and contain no secrets, run `git add -A`, create a concise commit, and push the current branch to its configured remote. Never stage unrelated pre-existing user work or secrets; if unrelated changes exist, stage only the intended task files instead.
- After pushing, verify the push result, record the exact commit hash and app version, and confirm the worktree is clean. Do not claim deployment succeeded unless the push succeeded.

## Camera Scanner ROI — Permanent Behavior

- Never reintroduce a green locked/frozen ROI state, green focus border, focus-locking logic, or the `"פוקוס ננעל ✓"` badge.
- Keep each camera ROI freely draggable and resizable before camera startup and while scanning, using Pointer Events, `touch-action: none`, and touch-friendly edge/corner handles. Clamp its position and dimensions inside the camera container and enforce a sensible minimum size.
- Keep the ROI outline continuously animated as a high-visibility yellow (`#FFD600`) dashed 360-degree marching-ants SVG `<rect>` using an infinite `stroke-dashoffset` animation. Pointer down, movement, release, and camera state must not pause the animation or change its color.
- On pointer release, retain the final ROI geometry and synchronize active focus/crop coordinates to that exact area without locking. Barcode decoding and receipt capture must always use the current ROI coordinates.
