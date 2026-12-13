# NEXFIT Community — product and authorization contract

Status: design baseline only. This document does not authorize database changes or public release.

## Product boundary

Community is a social projection of selected activity data, not the activity ledger itself.

- An activity may exist in the athlete's private history without a post.
- Importing or completing an activity never publishes it automatically.
- A post references its source activity; it does not copy, rewrite, or own the source record.
- Editing or deleting a post must not alter the original workout/activity.
- The first release is an opt-in activity feed, not a public health profile.

## MVP experience

1. Community feed, ordered newest first, with stable cursor pagination.
2. Follow/unfollow athletes. Private profiles may require follow approval.
3. Explicitly publish an eligible activity with a preview and visibility choice.
4. Visibility choices: private (owner only), followers, public.
5. Kudos/reactions.
6. Block and report controls before any broad launch.
7. Comments are a later phase, after moderation and abuse controls are available.

The feed should display only athlete-approved fields: activity type, title, local date/time at a coarse level, duration, distance, elevation when available, and optional caption. Imported source can be shown as attribution, not as a public account identifier.

## Sensitive data exclusions

Never include by default:
- weight, body measurements, body assessment notes;
- sleep, HRV, oxygen saturation, detailed heart-rate streams;
- private training notes, set-level logs, exercise loads or program details;
- email, phone, account identifiers;
- exact GPS tracks, home/work coordinates, or precise start/end locations.

If route sharing is introduced later, it must be a separate explicit choice with start/end privacy zones and a preview of the exact route being published. Avoid storing or displaying precise location unless the feature requires it.

## Authorization matrix

| Resource | Owner | Approved follower | Other authenticated user | Anonymous |
|---|---|---|---|---|
| Private profile fields | Read/update | No | No | No |
| Private activity history | Read/manage | No | No | No |
| Private post | Read/manage | No | No | No |
| Followers-only post | Read/manage | Read only while follow is active and not blocked | No | No |
| Public post | Read/manage | Read | Read only if product policy explicitly permits | No in MVP |
| Kudos | Manage own reaction | Create/remove if post visible | Create/remove if post visible | No |
| Comment (later phase) | Manage own post/comment | Only if post visible and interaction allowed | Only if post visible and interaction allowed | No |
| Block/report | Manage own list/reports | N/A | N/A | No |

Rules:
- Block takes precedence over follows, public visibility, cached feed entries, reactions, comments, search and notifications.
- A removed/expired follow immediately revokes followers-only access.
- Hiding a post in the UI is not authorization. Every read/write path must enforce the same policy server-side.
- Feed queries, profile views, search, counts, notifications, media URLs and pagination cursors must not reveal inaccessible records.
- A notification must re-check access when read; do not rely on the visibility state captured when it was queued.

## Post lifecycle and revocation

A post has an explicit lifecycle:
- **Draft:** visible only to its author; excluded from feeds, public profiles, counts and notifications.
- **Published:** eligible for reads only under its current visibility and the authorization rules above.
- **Hidden/moderated:** excluded from feeds, profile listings, public counts and new notifications; moderation access is restricted to authorized moderators and the author receives only the status information permitted by policy.
- **Removed:** no longer readable by other athletes and excluded from feeds, profiles, counts, search and notifications. Retain only the minimum audit/tombstone data required by a documented retention policy.

A visibility reduction (public → followers/private, or followers → private) must revoke access immediately across queries, profile views, search, counts, queued notifications, cached entries and media links. Previously issued media URLs must be short-lived or otherwise revocable; a visibility change must not leave a durable public URL.

## Follow approval and block transitions

For private profiles, follow requests use explicit states: **pending**, **approved**, **rejected** and **cancelled**. Only approved, active relationships grant followers-only access. The owner may approve or reject a pending request; the requester may cancel it. Rejected requests do not grant access and must not create repeated notifications without rate limits.

Blocking either party immediately denies access regardless of public visibility, revokes the effective follow relationship and invalidates pending requests in both directions. Unblocking does not silently restore a previous follow; a new request/approval cycle is required where applicable.

## Source eligibility, deletion and retention

Publishing is allowed only for an activity that is completed and owned by the requesting athlete. Revalidate ownership, completion status and publication eligibility on every create/update operation; do not trust a client-supplied activity ID or a previously cached authorization result. Store a reference to the source plus the approved projection fields, never a serialized session/activity object.

If the source activity is deleted, the post must become unavailable and be removed from feeds, profiles, counts, search and notifications; do not preserve a detached copy of its workout details. Account closure and confirmed moderation removal must follow a documented deletion/retention policy, including removal of media and derived caches. Any retained audit record must be minimized, access-restricted and time-bounded.

## Pagination and secondary surfaces

Cursors are opaque navigation tokens, not authorization grants. Every page must re-evaluate current visibility, follow state, block state and post lifecycle on the server. Client-provided IDs, timestamps or cursor contents must never bypass these checks. Apply the same authorization to counts, search, notifications, reactions, comments and media retrieval; do not infer visibility from feed membership or stale cache entries.

## Conceptual resource boundaries (not a migration)

- Athlete social settings: profile visibility, follow approval, discoverability, notification preferences.
- Follow relationship: follower, followed athlete, status, timestamps.
- Social post: author, source activity reference, caption, selected display fields, visibility, publication timestamps, moderation state.
- Reaction: post, actor, reaction type, uniqueness per actor/post/type.
- Block: blocker, blocked athlete, created timestamp.
- Report: reporter, target type/id, reason, moderation status, timestamps.
- Comment (later): post, author, body, moderation state, timestamps.

The social post is a projection with an allowlist of fields. It must not serialize an entire activity/session object into JSON and expose it to the feed.

## Abuse and moderation baseline

Before beta:
- rate-limit follow requests, posts, reactions, reports and (later) comments;
- prevent repeated notifications and reaction spam;
- support report, block, mute/hide and moderation review;
- validate caption length and reject executable markup;
- escape user-generated text on render;
- constrain media type/size and use private storage with scoped access if images are added;
- keep an auditable moderation trail without exposing reporter identity to the reported user;
- define retention, appeal, and account deletion behavior.

## Release sequence

A. UX prototype and copy review, with no live social data.
B. Threat model and server authorization tests.
C. Isolated schema/API prototype with RLS/PostgREST tests, cross-user access tests and abuse limits.
D. Small closed beta with report/block/moderation operational.
E. Gradual release after privacy review and recovery rehearsal.

## Release gates and data preservation

- No production DDL/DML, migrations, RLS, grants, Storage policy or Supabase configuration changes until a logical backup has been restored successfully into an isolated environment and migration history #542 is reconciled.
- No existing activity is published, modified or deleted by the introduction of Community.
- No paid infrastructure or third-party moderation spend without explicit approval.
- Treat privacy and authorization failures as release blockers, not follow-up improvements.
