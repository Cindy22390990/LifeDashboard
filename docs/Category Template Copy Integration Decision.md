# Category Template Copy Integration Decision

## Purpose and Scope

This is a read-only architecture review and integration decision for the existing Category Template copy service. No code, API, or database changes are made by this document.

The current implementation is in [CategoryTemplateCopyService.cs](../LifeDashboard.Application/CategoryTemplates/CategoryTemplateCopyService.cs). The static catalog is in [CategoryTemplateProvider.cs](../LifeDashboard.Application/CategoryTemplates/CategoryTemplateProvider.cs). The intended lifecycle and copy flow are described in [Category Template Copy Flow Design.md](./Category%20Template%20Copy%20Flow%20Design.md).

The currently approved default keys remain `FOOD`, `TRANSPORT`, and `ENTERTAINMENT`. `SHOPPING` and `SALARY` have unresolved `BucketType` values and must not be copied.

## 1. Future DI Registration

### Current composition root

`LifeDashboard.Api/Program.cs` is the current composition root. It manually registers Application services and repositories, including `ICategoryRepository` / `CategoryRepository`, `ICategoryService` / `CategoryService`, and `IAuthService` / `AuthService`.

Neither `ICategoryTemplateProvider` nor `ICategoryTemplateCopyService` is currently registered. The copy service is therefore not available through runtime DI yet.

### Recommended lifetimes

When integration is approved, register both in `Program.cs` alongside the existing Category registrations:

| Service | Suggested registration | Reason |
|---|---|---|
| `ICategoryTemplateProvider` → `CategoryTemplateProvider` | Singleton | The provider is stateless and reads an immutable static catalog. |
| `ICategoryTemplateCopyService` → `CategoryTemplateCopyService` | Scoped | It depends on `ICategoryRepository`, which uses the scoped EF Core DbContext. |

The provider could also be scoped without functional harm, but Singleton expresses its immutable, stateless role. The copy service must not be Singleton because that would capture scoped persistence dependencies.

No public API is required merely to register these services. If automatic onboarding is selected, the application flow can call the copy service internally.

## 2. AuthService Registration Integration Point

### Current registration behavior

`AuthService.RegisterAsync` currently:

1. Checks whether the username exists.
2. Hashes the password and creates a `User`.
3. Calls `IUserRepository.AddAsync`.

`UserRepository.AddAsync` immediately calls `SaveChangesAsync`; therefore the User is persisted before `RegisterAsync` returns. Registration does not return the new User ID. `AuthController.Register` then returns only a success message.

Login creates a JWT containing `ClaimTypes.NameIdentifier` for the User ID. The API already has a claims helper for reading that ID. There is currently no onboarding initialization endpoint or call to the copy service.

### Recommendation

Prefer a separate first-login/onboarding application flow after account persistence, rather than adding Category Template responsibilities directly to `AuthService`. This keeps authentication focused and gives provisioning a natural retry point. An authenticated onboarding handler can obtain the User ID from the authenticated identity and call `ICategoryTemplateCopyService`.

If product instead requires Categories to exist as part of successful registration, use an orchestration boundary that owns both User creation and Category provisioning in one database transaction. Directly adding the copy service after the current `IUserRepository.AddAsync` call is not atomic: a copy failure leaves the User persisted, and retrying registration fails because the username already exists.

## 3. Copy Failure Strategy

### Current behavior

The copy service queues all new Categories and calls `ICategoryRepository.SaveChangesAsync` once. It does not catch persistence or provider errors, so failures propagate to its caller. This is preferable to silently reporting success, but the caller and retry policy are not implemented yet.

### Recommended policy

For first-login/onboarding:

- Treat a copy failure as an onboarding/provisioning failure, not an authentication failure.
- Do not mark provisioning complete until the copy operation succeeds.
- Allow the user or system to retry the same operation.
- Make the retry safe through stable per-User/template identity, not display-name inference.
- Return/report the failure explicitly; do not convert infrastructure failures into a success response.

EF Core normally wraps a relational `SaveChanges` operation in a transaction, so the service's single save avoids committing only some of the queued Categories. However, that save does not include the earlier User save in `AuthService`; those operations are not atomic together under the current flow.

For registration-time provisioning, either:

1. Wrap User creation and template copies in one transaction on the same scoped DbContext and roll back the registration if copying fails; or
2. Persist the User first and adopt the explicit retryable onboarding policy above.

Do not treat an unhandled database failure as a username/input validation error. The current AuthController maps `InvalidOperationException` from registration to HTTP 400; provisioning errors should have a distinct, intentional response policy if they are ever exposed through that endpoint.

## 4. Risk Review: Name-Based Skip

The current copy service loads Categories for the specified User and skips a template when a Category with the same name already exists, using case-insensitive comparison. It has a TODO noting that a same-name custom Category may be skipped unintentionally.

This is a provisional heuristic, not reliable source identification:

| Scenario | Risk |
|---|---|
| User created a custom Category named `餐飲`, `交通`, or `娛樂` | The default Template is skipped even though the existing Category may not be a copy. |
| User renames a copied default | Current Category update flow allows renaming and stores no source marker; a later initialization can create a second copy under the original Template name. |
| User deletes a copied default | Category deletion is currently physical; a later initialization can recreate it. |
| Two initialization requests run concurrently | Both can read before either saves and both can add the same name. |
| Template display name or localization changes | Name comparison can fail to recognize a prior copy or can collide with a custom Category. |

The database has a non-unique index on `(UserId, Name)`, not a unique constraint. It does not prevent concurrent duplicate inserts.

**Decision:** Do not rely on name matching for production onboarding or claim reliable idempotency. It may remain a temporary best-effort guard for explicit, low-risk use, but it can suppress valid defaults and cannot reliably handle rename, deletion, catalog changes, or concurrent calls.

## 5. Is a `SourceTemplateKey` Migration Needed?

### Decision

**Recommended before integrating automatic provisioning.** The current static catalog has stable keys, but Category has no field linking a user-owned copy to its Template. Persisting a nullable `SourceTemplateKey` on Category is the direct way to identify copies, enforce the default-name policy, and distinguish them from same-name custom Categories.

Existing Categories should remain unlinked (`SourceTemplateKey = null`). Do not backfill by matching names: a matching name does not prove Template origin.

### Deletion and uniqueness must be included in the decision

Adding `SourceTemplateKey` alone is not sufficient if a copied Category can be deleted and the next retry must not recreate it. The current Category repository physically removes Categories, while Transactions have a restrictive Category relationship.

Before migration, choose one durable lifecycle mechanism:

- Soft-delete/tombstone a copied Category while retaining its `SourceTemplateKey`; or
- Keep a separate per-User Template provisioning/deletion ledger.

Then add a uniqueness constraint/index appropriate to that choice, typically one `(UserId, SourceTemplateKey)` per User, including the tombstone state so a deleted default is not provisioned again. The exact filtered-index semantics depend on whether soft-deleted rows retain the key.

### Migration implications

A future migration may need to:

- Add nullable `SourceTemplateKey` to Categories.
- Add the selected soft-delete or per-User template-state structure.
- Add a uniqueness rule for User/template identity.
- Leave all existing Categories unlinked; no inferred data backfill.
- Preserve existing Transaction references and history.

Do not create or apply that migration as part of this review.

## Recommended Integration Sequence

1. Decide and implement durable source identity plus deletion/tombstone semantics.
2. Add the migration and repository lookup/uniqueness support; leave legacy Categories unlinked.
3. Register `ICategoryTemplateProvider` as Singleton and `ICategoryTemplateCopyService` as Scoped in `LifeDashboard.Api/Program.cs`.
4. Add a retryable first-login/onboarding application flow that calls the copy service; keep it separate from AuthService unless registration-time atomicity is explicitly chosen.
5. Add API/UI onboarding only if the product needs an explicit client-driven flow.

Until source identity and retry semantics are addressed, the service is implemented but not DI-registered or integrated, and name-based skipping should be treated as a known limitation rather than a reliable idempotency guarantee.
