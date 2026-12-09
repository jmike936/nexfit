# NEXFIT — provider readiness and integration gates

Updated: 2026-12-09

This is a planning note based on the providers' public developer documentation. It is not proof that NEXFIT has been approved by any provider, and it does not authorize production credentials, spending, or backend changes.

## Apple Saúde / HealthKit

**Status: requires an iOS-native host.**

- Apple requires the app target to enable the HealthKit capability, create a HealthKit store, and request read/share authorization.
- The current NEXFIT is a web/PWA application. A PWA cannot call the native HealthKit framework directly.
- Before implementation, choose and validate an iOS-native container/app strategy, app signing, capability entitlement, privacy disclosures, and App Store review requirements.
- Ask only for the specific read types needed for the first feature. Do not request clinical health records.
- Read authorization is separate from write authorization; do not request write access unless a concrete NEXFIT feature needs it.

Official reference: https://developer.apple.com/documentation/healthkit/setting-up-healthkit

## Strava

**Status: best first cloud integration candidate, subject to developer account eligibility and app review.**

- OAuth 2.0 is required. Register an application and keep the client secret on a trusted server, never in browser code.
- Request the least-privilege scope. For reading activities visible to Everyone/Followers, use `activity:read`; request `activity:read_all` only if private activities are a necessary, justified feature. Do not request `activity:write` for an import-only integration.
- Validate which scopes the athlete actually granted; users can decline individual requested scopes.
- New applications start in Single Player Mode (one athlete). Strava's current onboarding documentation states that a Strava subscription is required to create an app; expanded access and review are required before connecting more athletes.
- Respect the published per-application rate limits, process 429 responses, and use webhooks rather than aggressive polling where appropriate.
- Strava's changelog states that the API base URL change to `https://api-v3.strava.com` is scheduled to be available starting 2027-01-04. Keep the API base URL configurable and verify the effective date before production rollout.

Official references:
- OAuth and scopes: https://developers.strava.com/docs/authentication/
- Scope changes: https://developers.strava.com/docs/oauth-updates/
- Rate limits and athlete capacity: https://developers.strava.com/docs/rate-limits/
- API changelog: https://developers.strava.com/docs/changelog/

## Zepp / Amazfit

**Status: partner approval required before implementation can be considered production-ready.**

- Zepp's onboarding sequence requires developer account verification, enterprise verification, application registration, data-permission requests, and API credential generation.
- A publicly accessible HTTPS callback endpoint is required.
- Activity FIT delivery uses a ping-then-pull flow; health summary data uses push delivery to the partner callback.
- Zepp uses OAuth 2.0, webhooks/events and REST APIs. Client secrets must remain server-side.
- Confirm which data categories are approved for the NEXFIT application before implementing each event handler.

Official references:
- Platform introduction: https://devopen.zepp.com/docs/getting-started/introduction
- Partner onboarding: https://devopen.zepp.com/docs/getting-started/partner-onboarding
- Quick start: https://devopen.zepp.com/docs/getting-started/quick-start

## Garmin

**Status: verify current partner intake and commercial terms before committing to a delivery date.**

- Garmin Connect Developer APIs are partner-oriented. Public program material describes Activity, Health, Training and other APIs, but NEXFIT must confirm current application eligibility, access tier, permitted data, historical access, user capacity and pricing directly with Garmin.
- Do not build against unofficial scraping, reverse-engineered endpoints, or a third-party's user credentials.
- Keep Garmin as a later adapter until access and terms are confirmed.

Official reference: https://developerportal.garmin.com/developer-programs/connect-developer-api

## Android Health Connect

**Status: separate Android-native workstream.**

- Health Connect is not a web browser API. It requires a compatible Android application layer and runtime permission flow.
- Keep it separate from Apple HealthKit because the permission model, data types and platform lifecycle differ.

## Shared architecture rules

- External provider credentials and refresh tokens stay on the server, encrypted at rest, excluded from client bundles, telemetry and logs.
- Use per-provider adapters that translate into the canonical activity contract in `src/integrations/external-activity-contract.js`.
- Store provider identity and external activity ID for idempotency. Never assume two providers' IDs share a namespace.
- Cross-provider similarity is only a review hint. Do not auto-merge, overwrite or delete athlete history.
- Import only fields the athlete authorized and the provider approved. Exclude precise routes, sleep, HRV, SpO2, weight and measurements from the first activity-import scope.
- Disconnect/revoke must stop future imports and must not delete activities originally recorded in NEXFIT.
- No automatic social publication. The Community post is a separate explicit action.

## NEXFIT release gates

1. Backup logical and restoration rehearsal in an isolated environment.
2. Reconcile production migration history (#542) and review schema/RLS drift.
3. Validate provider eligibility, application terms, scopes, quotas and privacy disclosures.
4. Implement secrets/token storage and callbacks in an isolated backend environment.
5. Test OAuth state/PKCE where supported, token rotation/revocation, webhook authenticity, retries, idempotency and rate limits.
6. Only then consider production migration/configuration, with explicit approval and a rollback plan.
