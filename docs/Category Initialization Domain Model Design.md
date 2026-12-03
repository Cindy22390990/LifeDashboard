# Category Initialization Domain Model Design

## Decision Summary

Use one `UserOnboarding` entity/table with one row per User for the current Category-initialization workflow. Do not introduce a step-based table yet: there is one onboarding workflow, and its status plus catalog version can be represented directly.

Keep Category provenance on `Category.SourceTemplateKey`. `UserOnboarding` records the User-level workflow state; it is not a Category-to-Template mapping and does not replace per-Category source or deletion state.

## 1. Single `UserOnboarding` Entity vs Step-Based Model

### Option A — One UserOnboarding row

Conceptually:

```text
UserOnboarding
{
    UserId,
    CategoryInitializationStatus,
    CategoryCatalogVersion,
    StartedAtUtc?,
    CompletedAtUtc?,
    LastAttemptAtUtc?,
    UpdatedAtUtc
}
```

**Advantages**

- Simple one-to-one relationship with User.
- Status and catalog version are easy to retrieve for first-login routing.
- The current workflow has one required initialization operation.
- The Coordinator can update one record when starting, retrying, or completing initialization.

**Disadvantages**

- Adding many independent onboarding workflows may grow this entity with more status/version fields.
- A generic single `Status` would become ambiguous as soon as multiple workflows exist; fields must remain workflow-specific.

### Option B — Step-based rows

Conceptually:

```text
UserOnboardingStep
{
    UserId,
    StepKey,
    Status,
    Version?,
    StartedAtUtc?,
    CompletedAtUtc?,
    UpdatedAtUtc
}
```

**Advantages**

- Independent status and retry history per onboarding step.
- New steps can be introduced without adding a status column for every workflow.
- Appropriate when onboarding has multiple optional or independently versioned steps.

**Disadvantages**

- Requires a composite uniqueness rule such as `(UserId, StepKey)`, more repository/query logic, and more coordination.
- The Frontend must aggregate multiple step records to determine whether onboarding is complete.
- Adds flexibility and migration surface before the product has multiple onboarding steps.

### Recommendation

Choose **Option A** now. Keep the field explicitly named `CategoryInitializationStatus`, not a generic `Status`. Revisit a step-based model if onboarding grows to several independent workflows with their own retry/version lifecycles.

## 2. Status Enum

Use a workflow-specific enum with explicit, stable persisted values:

```csharp
public enum CategoryInitializationStatus
{
    NotRequired = 1,
    InProgress = 2,
    RetryableFailure = 3,
    Completed = 4
}
```

Semantics:

- **No UserOnboarding row:** `NotStarted` for a User in the post-rollout cohort. This is derived state, not a persisted enum value.
- **NotRequired:** A legacy User explicitly excluded from automatic default initialization. It is not a user-selected skip.
- **InProgress:** Initialization has started for the User's pinned catalog version.
- **RetryableFailure:** Initialization failed; the same catalog version can be retried.
- **Completed:** Copying succeeded and the status was saved. Ordinary login must not rerun initialization.

There is no `Skipped` status because initial default setup is not skippable. A deleted default does not reset overall initialization to `NotStarted`.

Transitions:

```text
No row (NotStarted) → InProgress → Completed
                              ↘ RetryableFailure → InProgress
Existing legacy User → NotRequired
```

Persisted enum values must not be reordered or reused. The Coordinator sets a status explicitly and marks `Completed` only after the Copy Service succeeds.

## 3. Template Version Field

Store `CategoryCatalogVersion` on `UserOnboarding` as a nullable integer:

- Set it when a User's first initialization attempt begins.
- Keep it unchanged on retries, including retries after failure.
- Require it for `InProgress`, `RetryableFailure`, and `Completed`.
- Leave it null for `NotRequired` legacy Users.

The static catalog owns a monotonically increasing `DefaultCatalogVersion`. Stable keys such as `FOOD` remain independent of that version and are never reused for a different concept.

A completed User stays pinned to the version initialized. New templates or template edits do not automatically update existing User Categories. A failed initialization retries against the pinned version, so the static catalog must retain definitions for versions that still have pending/retryable Users. Any later update for existing Users is a separate explicit opt-in flow.

## 4. User / Category Relationship Boundary

```text
User 1 ─── 0..1 UserOnboarding
User 1 ─── 0..* Category
```

- `UserOnboarding.UserId` is the one-to-one owner key and FK to `User.Id`.
- `Category.UserId` remains the ownership FK for each user-owned Category.
- `UserOnboarding` does not reference Category IDs or hold copied Category data.
- `Category.SourceTemplateKey` identifies a specific Template copy; the onboarding row tracks the overall initialization version and status.
- Do not add a direct `UserOnboarding`-to-Category relationship or duplicate template mapping.
- Keep default Category rename/deletion policy on Category behavior. A deleted default must retain its source/deletion state (prefer soft deletion) so a retry cannot recreate it.

This keeps account authentication, onboarding state, and Category ownership as separate responsibilities. `AuthService` persists the User; the authenticated Coordinator creates or updates `UserOnboarding` and invokes the Copy Service.

## 5. Migration Impact

A future migration should:

1. Create a `UserOnboardings` table with a primary key/unique constraint on `UserId` and a FK to `Users`.
2. Add required `CategoryInitializationStatus` storage with no implicit default that could mark a User complete.
3. Add nullable `CategoryCatalogVersion`, plus the chosen timestamp fields.
4. Seed pre-rollout Users as `NotRequired` with no catalog version, so an absent row can safely mean `NotStarted` only for Users in the post-rollout cohort.
5. Leave existing Categories' `SourceTemplateKey` null; do not infer Template origin from names or other fields.
6. Preserve the separate nullable `SourceTemplateKey` migration and its ordering; no Template Category backfill is required.

If soft deletion is required to preserve a deleted default's source key, add the Category deletion state and corresponding read/query behavior as a separate, coordinated migration. If physical Category deletion remains, a per-User Template tombstone ledger is required; the one-to-one `UserOnboarding` row alone does not record individual Template deletions.

The migration must not add Category defaults, change AuthService behavior, or create an API contract. No migration is created or applied as part of this design.

## 6. Follow-Up Implementation Tasks

### Task 1 — Domain model

- Add `UserOnboarding` with the one-to-one User key.
- Add `CategoryInitializationStatus` with the stable values above.
- Enforce required catalog version for active/completed initialization states and null version for `NotRequired`.

### Task 2 — Persistence and migration

- Add DbContext mapping, repository, and migration for `UserOnboardings`.
- Seed existing Users as `NotRequired`; new Users remain without a row until the Coordinator starts.
- Keep the Category source-key migration separate and do not backfill existing Categories.
- Decide soft-delete/tombstone behavior and add its persistence changes if needed.

### Task 3 — Application Coordinator

- Add status/result contracts and the Coordinator implementation.
- Pin the catalog version at first attempt and preserve it across retries.
- Call the existing Copy Service; persist `Completed` only after it succeeds.
- Handle stale `InProgress` state, retryable failures, and concurrent calls safely.

### Task 4 — API composition and authenticated entry point

- Register the Coordinator and repository with scoped lifetimes.
- Add an authenticated status/initialize operation only if required by the Frontend.
- Resolve User ID from the authenticated identity; do not accept it from the request body.
- Keep `AuthService` focused on account creation and authentication.

### Task 5 — Frontend and verification

- Route new Users through first-login onboarding and show progress or retryable failure.
- Do not offer a skip action; leave unrelated application areas available when possible.
- Refresh Category data and enable Category-dependent transaction creation after completion.
- Test legacy `NotRequired` Users, first initialization, retry, completed state, catalog pinning, deleted defaults, and concurrent requests.
