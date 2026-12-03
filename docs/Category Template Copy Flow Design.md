# Category Template Copy Flow Design

## Purpose and Scope

Design how approved static Category Templates become user-owned Categories. This document proposes future behavior only; it does not change Entities, migrations, APIs, AuthService, Frontend, or the database.

The current static catalog is in [CategoryTemplateProvider](../LifeDashboard.Application/CategoryTemplates/CategoryTemplateProvider.cs). The current BucketType decision is in [Category Template BucketType Decision.md](./Category%20Template%20BucketType%20Decision.md).

Only these templates are eligible for initial copying:

- `FOOD`
- `TRANSPORT`
- `ENTERTAINMENT`

`SHOPPING` and `SALARY` remain unresolved because their `BucketType` is null. A copy operation must not invent a BucketType or create a Category from an unresolved template.

## 1. Copy Service Responsibility

Create an Application-layer `ICategoryTemplateCopyService` when the product is ready to provision copies. It should own the use case of copying eligible templates for a specific User, rather than adding template-specific behavior to Category Entity or persistence.

Responsibilities:

1. Read the selected Template through `ICategoryTemplateProvider`.
2. Verify that its `BucketType` is resolved and valid before creating a Category.
3. Use the authenticated/onboarding User ID supplied by the calling Application flow; never accept an arbitrary owner ID from a client.
4. Determine whether this User already has a copy for the stable template key.
5. Create a normal User-owned Category copy through existing Category domain/service rules.
6. Preserve the Template key as provenance if the selected tracking design requires it.
7. Process the initial set atomically where possible, or make partial progress safely retryable.

Suggested conceptual operation:

```text
EnsureDefaultCategoriesAsync(userId)
```

It should use an explicit allowlist of `FOOD`, `TRANSPORT`, and `ENTERTAINMENT`; it should not blindly copy every item returned by `GetTemplates()`. A separate operation may copy one user-selected template later.

The current Category repository has no source-template lookup. Idempotent copy therefore depends on the future provenance/state design in section 4; comparing display names is not sufficient.

## 2. Establishment Timing

### A. Create defaults during User registration

**Advantages**

- Categories exist immediately after registration.
- No empty-category state is needed on the first dashboard visit.
- Registration can present one complete account-creation operation.

**Disadvantages**

- The current AuthService only creates a User; it would gain Category/template responsibilities or need to call a new orchestrator.
- User creation and Category creation must share a transaction or recover from a partially initialized User.
- A failure to create a default could fail registration or leave retries to repair it.
- More work is added to a sensitive authentication path.

**Impact on current AuthService**

Direct integration would change AuthService dependencies and its current responsibility. Prefer a separate registration/onboarding coordinator if registration-time provisioning is chosen.

### B. Create defaults during first-login/onboarding

**Advantages**

- Keeps AuthService focused on identity creation.
- The User is already persisted and has an authenticated identity.
- The flow can show the defaults and explain what will be created before the user enters the main application.
- Failures can be retried without repeating registration.

**Disadvantages**

- The application must avoid showing an incomplete Category-dependent experience before initialization finishes.
- Onboarding completion and partial failure need explicit, retryable state.
- If the user skips onboarding, the product must decide whether to create defaults anyway or let the account remain without them.

**Impact on current AuthService**

No direct AuthService change is required if a separate Application onboarding handler calls the copy service after login. The current registration behavior remains unchanged.

### C. Let the User manually select templates

**Advantages**

- Users choose only the defaults they want.
- No automatic provisioning is needed for users who prefer an empty list.
- The copy operation can occur when the user explicitly requests it.

**Disadvantages**

- Requires a template-selection UI and likely template-read/copy API operations.
- Users may miss the default categories if there is no onboarding prompt.
- Does not alone satisfy a product expectation that all new users start with basic categories.

**Impact on current AuthService**

None. The user action happens after registration, but it requires Frontend and API work.

### Recommendation

Use **B, first-login/onboarding**, with automatic creation of the three approved defaults before the user proceeds to the Category-dependent application experience. Keep copying in a separate Application onboarding/copy service, not AuthService. If onboarding permits skipping, define whether skip means “create defaults later” or “continue with none.”

Registration-time and onboarding retries must be safe even if a prior attempt created only some of the Categories.

## 3. Idempotency

### Required behavior

For the same User and Template key:

- If an active copy already exists: **Skip**; do not update it and do not create a duplicate.
- If no copy or prior deletion marker exists: create one.
- If the User deleted the default: do not recreate it on a later initialization retry.

Do not update a copy when the Template changes. The User Category is independent user data, and Template revisions must not overwrite edits.

### Identify by Template key, not name

`FOOD` is a stable key; a localized or edited display name is not. Current Category queries/indexes use `UserId` and `Name`, and the repository has no template provenance. A user-created Category with the same name must not be assumed to be the FOOD copy.

If a User already has a same-name Category but no source marker, treat it as an independent Category. Do not silently merge it or alter its capability flags. Any duplicate-name resolution should be an explicit UX/product policy.

### Deletion and retry

The product allows deleting a default Category. If initialization later runs again, it must not recreate that deleted default. A hard-deleted Category loses its source key, so the system needs durable deletion/initialization state:

- Prefer soft deletion/tombstoning that retains the template key; or
- Keep a per-user Template state/ledger recording that the key was provisioned and later deleted.

The current Category repository physically removes Categories, and Transaction-to-Category uses a restrictive relationship. A referenced Category cannot simply be hard-deleted. The eventual Delete behavior must preserve historical transactions and the provisioning tombstone.

## 4. Source Template Tracking

### `SourceTemplateKey`

Best fit for the current Application static catalog:

- Keys such as `FOOD` and `ENTERTAINMENT` are stable and independent of display names.
- No Template database ID exists, so no database FK is available.
- It can support idempotency, default provenance, and the rule that a default's name cannot be changed.

If stored on Category, it would be nullable: custom Categories have no source. A `(UserId, SourceTemplateKey)` uniqueness rule can prevent multiple copies of the same active template. To preserve deletion behavior, use soft deletion or a separate tombstone/ledger.

### `SourceTemplateId`

This is appropriate only if the catalog later becomes a database-backed `CategoryTemplate` table. It allows a real FK and catalog lifecycle management, but requires a migration and template persistence. A stable external `TemplateKey` should still exist; database IDs should not replace the stable key in application contracts.

### Recommendation

For the current static catalog, use `SourceTemplateKey` as the conceptual provenance identifier. Do not add it in this task. Pair it with a durable deleted/provisioned state so deletion does not make a template eligible for accidental re-creation.

## 5. Category Lifecycle After Copy

A copied Template becomes a **User-owned Category**, not a shared System Category:

- It has the User's `UserId`.
- Changes affect only that User's copy.
- It can be deleted without deleting or changing the Template.
- Template changes apply to future copies only.
- Its `SourceTemplateKey` records origin; it is not a live inheritance link.

The product policy says a default copy may be deleted but may not be renamed. Therefore it is not fully identical to a custom Category from an editing-policy perspective. The copy service/Category Update flow will need to enforce the name rule using its source marker. The User should still be able to edit other allowed properties according to the agreed Category policy; those edits must not change the Template.

If deletion is implemented as soft deletion, deleted copies remain hidden from normal Category selection while preserving the Template key and historical Transaction references. Existing Category queries and the delete flow would need to respect that state.

## 6. Future Implementation Tasks and Order

### Task 1 — Migration and persistence decision

- Decide between `SourceTemplateKey` on Category with soft deletion, or a separate per-user Template state/ledger.
- Add the selected provenance and durable deletion/idempotency state.
- Add a uniqueness rule for one User/Template key where appropriate.
- Leave existing Categories unlinked; do not infer source from names.
- Preserve Transaction history and current BucketType values.

This task comes first if the copy service needs persisted provenance to check and enforce idempotency.

### Task 2 — Backend Application copy service

- Implement `ICategoryTemplateCopyService` and its implementation.
- Copy only the approved keys and reject unresolved `BucketType` values.
- Reuse Category domain validation and persist through the existing Category repository/service boundary.
- Implement Skip semantics for existing copies and deleted-template tombstones.
- Make the initial batch atomic or safely retryable.
- Add unit tests for partial retries, duplicate prevention, unresolved templates, and no template mutation.

### Task 3 — Backend onboarding integration

- Add an onboarding application flow that calls the copy service after User persistence.
- Track completion or rely on per-template idempotency state.
- Do not add template copying directly to AuthService unless the product explicitly chooses registration-time creation.
- Define recovery when initialization fails midway.

### Task 4 — API, only if users can select templates manually

- Add template listing and a server-side copy operation only if the UI needs them.
- Obtain User ID from authentication.
- Do not expose mutable shared Category rows.
- Keep current Category Create and BucketType compatibility unchanged in this work.

### Task 5 — Frontend onboarding

- Show the three approved defaults and explain that they will be copied to the user's account.
- Handle retry/continue states without creating duplicates.
- Provide edit and delete controls according to the default Category lifecycle policy.
- Do not display `SHOPPING` or `SALARY` as creatable templates until their BucketType decisions are resolved.

## Recommended Flow Summary

```text
First-login onboarding
      ↓
ICategoryTemplateCopyService
      ↓
ICategoryTemplateProvider
      ↓
Approved templates with a valid BucketType
      ↓
User-owned Category copies (UserId + SourceTemplateKey)
      ↓
User edits or deletes their own copies
```

The operation is idempotent: existing copies are skipped, user edits are never overwritten, and deleted defaults are not silently recreated.
