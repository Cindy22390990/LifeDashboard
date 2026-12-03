# Category Initialization Coordinator Design

## Purpose and Decisions

This design coordinates first-login Category initialization without placing product setup in `AuthService`.

Current decisions:

- Category Templates are an Application static catalog.
- `ICategoryTemplateCopyService` exists and copies only `FOOD`, `TRANSPORT`, and `ENTERTAINMENT`.
- `Category.SourceTemplateKey` identifies a copied Category; existing Categories are not backfilled.
- Default Categories cannot be renamed, but Users may delete them.
- Initial setup cannot be skipped. A failure leaves onboarding retryable.

The Coordinator does not own Category construction. It orchestrates onboarding state and calls the existing Copy Service.

## 1. Initialization Coordinator Responsibilities

Create an Application-layer coordinator, for example `ICategoryInitializationCoordinator`, to own the per-User onboarding use case.

Responsibilities:

1. Accept a trusted User ID from the authenticated application flow; do not accept an arbitrary User ID from a client.
2. Read the User's initialization state and determine whether the initial catalog has already been completed.
3. If initialization is pending, invoke `ICategoryTemplateCopyService.CopyDefaultCategoriesAsync(userId)`.
4. Mark the initialization complete only after the Copy Service succeeds.
5. On failure, preserve an incomplete/retryable state and return or propagate an explicit failure.
6. Return a status that lets the caller distinguish not-started, in-progress, completed, and retryable-failure states.

The Coordinator must not:

- Create or mutate Category entities itself.
- Change `Category.SourceTemplateKey`.
- Modify `AuthService` responsibilities.
- Reapply Template changes to an already initialized User.
- Treat a same-name custom Category as a Template copy.

The Copy Service remains responsible for creating Categories and checking their `SourceTemplateKey`. The Coordinator owns overall onboarding state and version pinning.

## 2. Initialization State Management Options

### Option A — Derive state only from Categories

Check whether the expected Template keys appear in the User's Categories.

**Advantages**

- No separate onboarding state record.
- `SourceTemplateKey` already provides per-copy identity.
- Partial initialization can retry missing keys.

**Disadvantages**

- Does not explicitly record onboarding status or which catalog version was applied.
- A later Template catalog change can make an old User appear incomplete and unintentionally add new defaults.
- Physical deletion removes the key; a retry may recreate a default the User deleted.
- Cannot distinguish “not yet initialized” from “initialized on an older catalog version” without more state.

### Option B — One per-User initialization state record

Store one row per User, conceptually:

```text
UserCategoryInitialization
{
    UserId,
    Status,
    CatalogVersion,
    StartedAt,
    CompletedAt,
    LastAttemptAt
}
```

Possible statuses are `Pending`, `InProgress`, `Completed`, and `Failed`. Persist a stable error code or safe diagnostic reference if needed; do not store raw exception details as user-facing state.

**Advantages**

- Explicit onboarding status for the Frontend and retry flow.
- Pins the User to the initial catalog version.
- A completed User is not reinitialized just because a default was later deleted or the catalog changes.
- Allows onboarding progress to be independent of Category display names.

**Disadvantages**

- Requires a new persistence model, repository, migration, and concurrency handling.
- State updates must be coordinated with Category creation so `Completed` cannot be recorded before copying succeeds.
- This row records the overall initialization, not individual Template deletion history.

### Option C — Per-User, per-Template state ledger

Store one record per `(UserId, TemplateKey)`, with provisioning/deletion state and optionally a Category reference.

**Advantages**

- Explicit per-template progress and deletion tombstones.
- Can retain state if a Category row is physically deleted.
- Supports future per-template re-provision or restore workflows.

**Disadvantages**

- Duplicates some identity already stored in `Category.SourceTemplateKey`.
- Requires another table, repository, uniqueness rules, and coordinated writes.
- More complex than the current fixed initial catalog requires.

### Recommendation

Use **Option B** for overall onboarding state, together with `Category.SourceTemplateKey` for per-copy identity. Prefer soft deletion that retains the source key. Do not add a per-template ledger unless the product requires physical Category deletion while retaining per-template tombstones or an explicit restore/re-provision history.

This state row is not a `CategoryTemplateMapping` table: it tracks a User's onboarding/catalog version, not a relationship for every Category copy.

## 3. Onboarding Flow

```text
User registers
      ↓
AuthService persists User and remains focused on authentication
      ↓
User authenticates and enters first-login onboarding
      ↓
Authenticated caller obtains UserId
      ↓
CategoryInitializationCoordinator checks status/version
      ↓
ICategoryTemplateCopyService copies approved defaults
      ↓
Coordinator records Completed
      ↓
Frontend refreshes Categories and opens Category-dependent flows
```

Detailed behavior:

1. Registration creates only the User. It does not create Categories or fail because product initialization failed.
2. On the first authenticated application session, the Frontend requests onboarding status or invokes the initialization operation.
3. The server obtains the User ID from the authenticated identity.
4. If the state is `Completed` for the current initial catalog version, return success without calling the Copy Service again.
5. Otherwise mark the attempt `InProgress`, call the Copy Service, and mark `Completed` only after it succeeds.
6. On success, the Frontend refreshes Category data and continues into the application.
7. If initialization fails, keep the User authenticated and show a retry state. Do not allow Category-dependent transaction creation until initialization succeeds or the User has created a valid Category through a supported recovery flow. Unrelated application areas need not be blocked.

Any future API endpoint must derive `UserId` from authentication. A client must not submit another User's ID.

## 4. Retry Policy

- Never retry by creating a new User or by rerunning registration.
- Retry the initialization operation for the same User and catalog version.
- Do not offer a skip action during initial setup.
- Surface failures clearly and allow a user-initiated retry. Automatic retries, if added, should be bounded and limited to transient failures.
- Do not mark the state `Completed` if copying or persisting state fails.
- The Copy Service's source-key check makes successful prior copies idempotent. If the save succeeded but the response or completion-state write failed, retry should find existing source keys and create no duplicates.
- Serialize or coordinate concurrent initialization attempts per User. Add a database uniqueness safeguard for non-null `(UserId, SourceTemplateKey)` so a race cannot create duplicate copies; handle a uniqueness conflict by re-reading and verifying the existing source key.
- A completed initialization must not run again as a side effect of ordinary login or retry. A User-deleted default must not be automatically recreated.

For deletion, retain `SourceTemplateKey` on a soft-deleted Category. If physical deletion is required, the state model must preserve enough per-template deletion information to prevent accidental recreation.

## 5. Template Version Strategy

The static catalog should define an explicit `DefaultCatalogVersion` or equivalent version identifier alongside the stable Template keys.

Rules:

- Template keys such as `FOOD` remain stable and are never reused for a different concept.
- Catalog version identifies the set and meaning of defaults used for initial provisioning; it is separate from the individual Template key.
- Record the version applied for each User in the initialization state.
- A new User receives the currently approved catalog version.
- Changes to Template display data or capabilities do not overwrite existing User Categories.
- Do not automatically add newly introduced defaults to already completed Users. Existing Users remain pinned to their initialized version.
- If existing Users should receive later additions, make that a separate, explicit opt-in/preview-and-apply flow with its own migration and UX decision.
- If a Template's meaning changes materially, prefer a new stable key rather than silently repurposing the existing key.

`Category.SourceTemplateKey` does not need to store a catalog version for the current behavior because copies are independent and are not automatically synchronized. The per-User initialization record is the version authority.

## 6. Follow-up Implementation Tasks

### Task 1 — Persistence and lifecycle

- Add a per-User initialization state model and repository.
- Add the migration for status and catalog version.
- Decide and implement a durable deletion strategy for default Categories, preferably soft deletion that retains `SourceTemplateKey`.
- Add a filtered unique index for non-null `(UserId, SourceTemplateKey)` if it is not already present.
- Ensure Category queries hide deleted defaults while historical Transactions remain readable.

### Task 2 — Application Coordinator

- Define the Coordinator interface, status/result contract, and implementation.
- Call the existing Copy Service only for a pending User and approved catalog version.
- Persist `Completed` only after copying succeeds.
- Support retry, partial state recovery, and duplicate/concurrent calls.
- Add focused tests for first initialization, retry after failure, already-completed state, deleted default, and concurrent requests.

### Task 3 — API composition and authenticated entry point

- Register the Coordinator and its state repository in the API composition root with appropriate scoped lifetimes.
- Add an authenticated onboarding status/initialize operation if the Frontend requires an API boundary.
- Derive the User ID from the authenticated principal; never accept it from the request body.
- Keep AuthService unchanged.

### Task 4 — Frontend Onboarding

- Check initialization status after authentication.
- Show progress, success, and actionable retry states.
- Do not offer skip during initial setup.
- Refresh Category queries and enable Category-dependent transaction creation only after initialization succeeds.
- Keep unrelated application areas available when possible.

### Task 5 — Versioned catalog operations

- Define the catalog version bump policy and stable-key review process.
- Test that a newer static catalog does not silently add defaults to Users whose initialization is already complete.
- Treat any later User opt-in to new Templates as a separate feature.

## Recommended Design Summary

Use a per-User initialization state record to manage onboarding status and pin the applied static catalog version. Use `Category.SourceTemplateKey` to identify each copied Category and preserve it through soft deletion. The Coordinator runs after authentication, calls the existing Copy Service, supports explicit retry without skip, and never couples product initialization to `AuthService`.
