# Category Initialization Persistence Decision

## Decision Summary

Persist Category initialization state in a separate, one-to-one `UserOnboarding` record, not in `UserPreference`.

Use the record to track `CategoryInitializationStatus` and the `CategoryCatalogVersion` applied or being attempted. Use `Category.SourceTemplateKey` for per-Category source identity; the onboarding record is not a Category-to-Template mapping.

This is a design decision only. No code or migration is changed by this document.

## 1. Coordinator State Location

### Recommended model

Create one `UserOnboarding` record per User. Keep Category initialization fields explicit so a future onboarding workflow does not turn one generic status into ambiguous state.

Conceptual model:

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

Responsibilities:

- The Coordinator creates or updates this record after authentication; `AuthService` does not create it.
- The record stores overall onboarding progress and the initial catalog version.
- `Category.SourceTemplateKey` continues to identify individual copied Categories.
- Do not store Category names or duplicate Category-to-Template mappings in this record.
- Do not store raw exception text as user-facing state; use a stable failure code or safe diagnostic reference if required.

For a User created after rollout, no `UserOnboarding` row means initialization is `NotStarted`. The first Coordinator call creates the row and explicitly sets its status; do not rely on a database default.

## 2. `UserPreference` vs `UserOnboarding`

The existing `UserPreference` is a one-to-one User record for configurable defaults such as the default expense account and default Category. Its repository performs a read/upsert for those settings. It is not a lifecycle or onboarding record.

| Concern | Add state to `UserPreference` | Separate `UserOnboarding` |
|---|---|---|
| Domain purpose | Mixes user-selected preferences with system initialization workflow state. | Separates onboarding progress from user-configurable defaults. |
| Current row lifecycle | Preference row may not exist until settings are saved; its absence cannot reliably mean “onboarding not started.” | Coordinator can create the row at first authenticated onboarding. |
| Update behavior | Preference saves could accidentally affect or overwrite initialization fields. | Preference writes and initialization status have independent persistence rules. |
| Future growth | Couples future onboarding processes to preference APIs and validation. | Can hold explicit onboarding progress and catalog-version state without changing preference semantics. |
| Migration impact | Requires altering `UserPreferences` and coordinating its optional existing rows. | Requires a new one-to-one table and a rollout rule for existing Users. |

**Decision:** Use `UserOnboarding`. Do not add initialization status or catalog version to `UserPreference`.

## 3. Status Enum

Define a workflow-specific enum, for example:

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

- **No row:** `NotStarted` for a User in the post-rollout onboarding cohort. This is derived state, not a persisted enum value.
- **NotRequired:** A pre-rollout/legacy User explicitly excluded from automatic default initialization. It is not a user-facing “skip” option.
- **InProgress:** The Coordinator has started initialization for the pinned catalog version.
- **RetryableFailure:** Initialization failed; the same User and catalog version may be retried.
- **Completed:** The Copy Service succeeded and the state was persisted. Ordinary login and retry must not run initialization again.

There is deliberately no `Skipped` status: initial default setup is not skippable. A deleted default remains a deletion decision and must not reset the overall state to `NotStarted`.

Persist explicit stable integer values if the database stores the enum as an integer. Do not reorder or reuse persisted values. The Coordinator must set status explicitly when creating a row.

Expected transitions:

```text
No row (NotStarted) → InProgress → Completed
                              ↘ RetryableFailure → InProgress
Existing legacy User → NotRequired
```

Only mark `Completed` after the Copy Service succeeds. If the Category save succeeds but saving `Completed` fails, a retry is safe because the copied Categories carry `SourceTemplateKey`.

## 4. Template Version Management

Add a monotonically increasing `DefaultCatalogVersion` to the static catalog. Store the version on `UserOnboarding` when initialization first starts, and retain it across retries.

Rules:

- Stable Template keys such as `FOOD` are independent of catalog version and must not be reused for a different concept.
- The catalog version identifies the approved default set and its semantics for initial provisioning.
- New Users use the current catalog version.
- A failed initialization retries against its already-pinned version, not a silently changed catalog.
- Keep static catalog definitions available for any version with Users still in `InProgress` or `RetryableFailure`.
- A completed User remains pinned to the completed version. New Templates or catalog changes do not automatically add or overwrite Categories for that User.
- Any later update for existing Users requires a separate, explicit preview/opt-in flow.
- `Category.SourceTemplateKey` does not need a version field because copied Categories are independent data and are not automatically synchronized.

## 5. Migration Impact

### New `UserOnboardings` table

A future migration should:

- Create a `UserOnboardings` table with one unique row per `UserId` and a foreign key to `Users`.
- Store `CategoryInitializationStatus` as a required field, with no implicit default that could mark a User complete.
- Store `CategoryCatalogVersion` and timestamps. The version may be null for `NotRequired` legacy rows; it must be set when a new User's initialization attempt begins.
- Choose appropriate delete behavior for the User relationship, consistent with the existing account lifecycle.

### Existing User cohort

Do not treat every missing state row as a new User. Otherwise the first Coordinator deployment could initialize all existing accounts unintentionally.

At migration time, seed existing Users with `NotRequired` state and no catalog version. This is a state/cohort migration only; it does **not** create Categories or infer their Template source. New Users created after the migration have no row until their first authenticated onboarding call.

### Category source and deletion lifecycle

- Keep the existing nullable `Categories.SourceTemplateKey` migration separate and apply it before the Coordinator relies on it.
- Do not backfill `SourceTemplateKey` for existing Categories.
- Add a filtered unique index for non-null `(UserId, SourceTemplateKey)` if not already present, so multiple custom Categories with null keys remain allowed and concurrent copies cannot duplicate a Template.
- Preserve `SourceTemplateKey` when a default Category is deleted. Prefer soft deletion/tombstoning; if physical deletion is retained, a separate per-User Template deletion ledger is required.
- A deletion-state schema change may require its own migration and Category query updates; the `UserOnboarding` row alone is not a substitute for individual deletion state if re-provisioning can occur outside the completed onboarding flow.

No migration is created or applied as part of this decision.
