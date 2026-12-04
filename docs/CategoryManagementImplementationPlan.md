# Category Management Implementation Plan

Status: proposed implementation plan  
Scope: Dashboard V4 Category Management vertical slice

This plan is based on [CategoryManagementFeatureSpec.md](./CategoryManagementFeatureSpec.md), [DashboardV4FeatureIntent.md](./DashboardV4FeatureIntent.md), and the current Category domain, V4 service, API, and page structure. It is a plan only; it does not authorize production-code changes.

## Current Implementation Snapshot

- `Category` already has `Name`, `Icon`, `BucketType`, `SupportsExpense`, `SupportsIncome`, and `SourceTemplateKey`. Its constructor and `UpdateDetails` enforce the core field rules.
- `GET /api/categories` is authenticated and uses `IV4CategoriesService` / `IV4CategoryReader`.
- `POST`, `PUT`, and `DELETE /api/categories` are also present, but use the older `ICategoryService`. The controller currently has two category Application-service dependencies.
- `ICategoryRepository` supports owner-scoped list/lookups and persistence, but has no transaction-usage query.
- The V4 page already lists, filters, searches, and edits categories. It only wires update; the page's edit dialog does not currently let users change `BucketType`.
- The existing frontend `CategoryService` exposes CRUD. V4 reads use `dashboardV4Client` and `useCategoriesReadQuery`; V4 mutation hooks provide the preferred query invalidation pattern.
- Existing backend category API coverage is in `LifeDashboard.Tests/V4/V4CategoriesApiTests.cs`. No Category Management page tests or browser E2E runner/configuration were found in the inspected frontend project.

### Scope reconciliation with the V4 intent

The intent mockup shows default-category selection, budget attribution, usage counts, and sorting by usage. The feature spec explicitly excludes default preference management, category budgets, and usage metrics from V1. This plan follows the narrower feature spec: keep those mockup elements out of the first implementation unless product scope is explicitly expanded.

## Decisions Required Before Implementation

1. **Default category on deletion:** proposed V1 behavior is to reject deletion with `409 Conflict` when `UserPreference.DefaultCategoryId` points to the category. This avoids silently changing a quick-create preference; the feature does not add a way to set that preference.
2. **Bucket type changes:** proposed V1 behavior is to reject a `BucketType` change when the category is referenced by any transaction, while allowing other editable fields. This avoids reclassifying historical Budget Radar totals. Product may instead approve retroactive changes with a clear warning.
3. **Application boundary:** use one category Application contract for read and write operations. Recommended direction: extend the existing `IV4CategoriesService` contract to own the V4 category operations and move—not duplicate—the existing command behavior from `CategoryService`. Retain the existing reader/repository responsibilities. Remove the controller's dual-service path after confirming no other backend callers require it.
4. **Browser E2E:** the frontend project currently exposes Vitest but no browser E2E runner. Decide whether to add/enable an approved E2E harness before treating browser E2E as a release gate.

## Implementation Phases

### Phase 1 — Read categories

**Goal:** Provide a single, authenticated, stable V4 category read contract before adding UI mutations.

#### Backend files

- **Controller:** `LifeDashboard.Api/Controllers/CategoryController.cs`
  - Keep `GET /api/categories`; obtain the owner ID from `User.GetUserId()`.
  - Route category reads through the single Application boundary selected above.
- **Application service/use case:**
  - `LifeDashboard.Application/Features/V4/Services/IV4Services.cs`
  - `LifeDashboard.Application/Features/V4/Services/V4CategoriesService.cs`
  - Reuse the current read projection/mapping and define the unified read response contract.
- **Repository / reader:**
  - `LifeDashboard.Application/Features/V4/Interfaces/IV4Readers.cs`
  - `LifeDashboard.Infrastructure/Repositories/V4CategoryReader.cs`
  - Retain owner scoping, no-tracking reads, and stable name ordering.
- **DTO:**
  - `LifeDashboard.Application/Features/V4/Dtos/CategoryReadDto.cs`
  - Preserve the current read fields and do not expose `UserId` or `SourceTemplateKey`.
- **DI:**
  - `LifeDashboard.Api/Program.cs`
  - Register only the selected active Application contract for the controller.
- **Tests:**
  - Extend `LifeDashboard.Tests/V4/V4CategoriesApiTests.cs` for ordering, empty results, authentication, and cross-user isolation.

#### Frontend files

- **Page:** `LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/CategoriesPage.tsx`
  - Preserve the existing list, filter, search, loading, empty, and retry states.
- **Components:** existing inline list and controls remain in the page for this phase; extract shared components only when create/edit dialogs are introduced.
- **API client:**
  - `LifeDashboard.Web/src/api/dashboard-v4/clients/dashboardV4Client.ts`
  - `LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts`
  - Keep `getCategories()` as the V4 read path.
- **Query hook / key:**
  - `LifeDashboard.Web/src/hooks/dashboardV4/useCategoriesReadQuery.ts`
  - `LifeDashboard.Web/src/api/queryKeys.ts`
- **Tests:**
  - Add `LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/CategoriesPage.test.tsx` for list rendering, filters, search, empty/error/loading states.
  - Add a focused query-hook test only if needed to verify the API/query contract independently.

**Exit criteria:** the page reads only the authenticated user's categories through one documented DTO contract; existing filters and error recovery remain functional.

### Phase 2 — Create category

**Goal:** Let a user create a category with the existing domain fields and validation.

#### Backend files

- **Controller:** `LifeDashboard.Api/Controllers/CategoryController.cs`
  - Keep `POST /api/categories`; derive `userId` from the JWT claim and return `201 Created` with the created category response.
- **Application service/use case:**
  - `LifeDashboard.Application/Features/V4/Services/IV4Services.cs`
  - `LifeDashboard.Application/Features/V4/Services/V4CategoriesService.cs`
  - Construct the entity, apply domain validation, and persist it using the existing category repository.
- **Repository:**
  - `LifeDashboard.Application/Repositories/Interfaces/ICategoryRepository.cs`
  - `LifeDashboard.Infrastructure/Repositories/CategoryRepository.cs`
  - Reuse `AddAsync` and persistence behavior; add no repository behavior without a concrete requirement.
- **DTO:**
  - `LifeDashboard.Application/Models/DTOs/CategoryDtos.cs` for existing create input validation.
  - Reuse `CategoryReadDto` as the successful response shape; do not accept an owner ID or template key from the client.
- **Tests:**
  - Extend `LifeDashboard.Tests/V4/V4CategoriesApiTests.cs` for successful creation, validation failures, and proof that a client-supplied owner ID cannot control ownership.
  - Add `LifeDashboard.Tests/V4/V4CategoriesServiceTests.cs` for mapping and owner assignment if Application service unit tests are kept separately.

#### Frontend files

- **Page:** `LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/CategoriesPage.tsx`
  - Add the create action and coordinate dialog open/close and mutation outcome.
- **Components:** add `LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/CategoryFormDialog.tsx`, shared with edit in Phase 3.
- **API client / DTO:**
  - `LifeDashboard.Web/src/api/dashboard-v4/clients/dashboardV4Client.ts`
  - `LifeDashboard.Web/src/api/dashboardV4/dashboardV4Client.ts`
  - Add a create request type in `LifeDashboard.Web/src/api/dashboard-v4/dto/categoryMutationDto.ts`.
- **Mutation hook:** add `LifeDashboard.Web/src/hooks/dashboardV4/useCreateCategoryMutation.ts`; invalidate `dashboardV4Keys.categories.all()` after success.
- **Tests:**
  - Extend `CategoriesPage.test.tsx` for form validation, pending state, create success/list refresh, and API error keeping the dialog open.
  - Add focused hook tests if mutation invalidation is not covered at page level.

**Exit criteria:** a valid category is persisted for the authenticated user and appears after the category query refreshes; invalid input is surfaced without a success-shaped response.

### Phase 3 — Update category

**Goal:** Support editing the approved V1 fields without losing ownership or seeded-category identity.

#### Backend files

- **Controller:** `LifeDashboard.Api/Controllers/CategoryController.cs`
  - Keep `PUT /api/categories/{id}` and return `404` for an ID not owned by the caller.
- **Application service/use case:**
  - `LifeDashboard.Application/Features/V4/Services/IV4Services.cs`
  - `LifeDashboard.Application/Features/V4/Services/V4CategoriesService.cs`
  - Load by both category ID and claim-derived user ID; call `Category.UpdateDetails`.
- **Repository:**
  - `LifeDashboard.Application/Repositories/Interfaces/ICategoryRepository.cs`
  - `LifeDashboard.Infrastructure/Repositories/CategoryRepository.cs`
  - Add a usage query only if required for the approved BucketType rule.
- **DTO:**
  - Reuse `UpdateCategoryDto` in `LifeDashboard.Application/Models/DTOs/CategoryDtos.cs`; keep `UserId` and `SourceTemplateKey` out of input.
- **Tests:**
  - Extend `LifeDashboard.Tests/V4/V4CategoriesApiTests.cs` for successful updates, validation, cross-user IDs, and the approved used-category BucketType policy.
  - Verify updating a template-seeded category preserves `SourceTemplateKey`.

#### Frontend files

- **Page:** `LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/CategoriesPage.tsx`
  - Replace direct `CategoryService.update` usage with the V4 mutation hook.
- **Components:** use `CategoryFormDialog.tsx` for create/edit; include the `BucketType` selector and explain the approved impact/restriction.
- **API client / DTO:**
  - Add `updateCategory(id, request)` to the V4 client interface and implementation.
  - Reuse the create/update request shape in `categoryMutationDto.ts`.
- **Mutation hook:** add `LifeDashboard.Web/src/hooks/dashboardV4/useUpdateCategoryMutation.ts`; invalidate the category query after success.
- **Tests:**
  - Extend `CategoriesPage.test.tsx` for edit-prefill, field validation, supported transaction flags, BucketType policy, pending/error behavior, and refreshed values.

**Exit criteria:** edits are owner-scoped, domain-validated, preserve template source identity, and make any approved historical Budget Radar impact clear to the user.

### Phase 4 — Delete category validation

**Goal:** Hard-delete only an owned, unused category, with explicit conflict handling.

#### Backend files

- **Controller:** `LifeDashboard.Api/Controllers/CategoryController.cs`
  - Keep `DELETE /api/categories/{id}`; map not-found to `404` and known in-use/default conflicts to `409`.
- **Application service/use case:**
  - `LifeDashboard.Application/Features/V4/Services/IV4Services.cs`
  - `LifeDashboard.Application/Features/V4/Services/V4CategoriesService.cs`
  - Verify ownership, transaction usage, and default preference before removal. Do not silently detach transactions or preferences.
- **Repository:**
  - `LifeDashboard.Application/Repositories/Interfaces/ICategoryRepository.cs`
  - `LifeDashboard.Infrastructure/Repositories/CategoryRepository.cs`
  - Add an owner-scoped transaction-reference check. The existing transaction-to-category relationship uses `DeleteBehavior.Restrict` and remains the final database safeguard for a concurrent reference.
  - Use `IUserPreferenceRepository` to detect the selected default. The current EF mapping stores `DefaultCategoryId` as a scalar and does not configure it as a Category foreign key, so the Application check is necessary.
- **DTO / error contract:**
  - Use the existing API error/ProblemDetails shape for conflict responses; do not expose database exception details.
- **Tests:**
  - Extend `LifeDashboard.Tests/V4/V4CategoriesApiTests.cs` for successful deletion of an unused category, in-use `409`, selected-default `409`, cross-user `404`, unauthenticated access, and preservation of transactions/category data on conflict.
  - Verify a database FK conflict caused by a concurrent transaction write is translated only when it is a recognized category-reference conflict.

#### Frontend files

- **Page:** `LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/CategoriesPage.tsx`
  - Open confirmation, prevent duplicate submissions, and refresh the category list only after server success.
- **Components:** add `LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/DeleteCategoryDialog.tsx`; explain that used/default categories cannot be deleted.
- **API client:** add `deleteCategory(id)` to the V4 client interface and implementation.
- **Mutation hook:** add `LifeDashboard.Web/src/hooks/dashboardV4/useDeleteCategoryMutation.ts`; invalidate categories after success and retain the item on failure.
- **Tests:**
  - Extend `CategoriesPage.test.tsx` for confirmation, successful refresh, pending state, and in-use/default conflict messaging.

**Exit criteria:** no optimistic removal; an in-use or selected-default category remains intact and the user receives a clear conflict message.

## Data Rules

### Default categories and default preference

- Onboarding template categories are ordinary user-owned rows. Editing must preserve `SourceTemplateKey`; user-created categories have no template key.
- Creating a category does not make it the default. Setting or changing `UserPreference.DefaultCategoryId` is outside this vertical slice.
- Proposed V1 deletion rule: reject deletion with `409 Conflict` if `DefaultCategoryId` refers to the category. Do not silently clear the user's quick-create preference.
- Do not automatically recreate a deleted template category; category template copying remains an onboarding responsibility.

### Delete validation

- Category ID must resolve for the authenticated user's ID.
- Reject deletion if any transaction references the category, including soft-deleted transaction rows if the database FK still references them.
- Reject deletion if it is the user's selected default category.
- Keep the FK restriction as a final integrity guard. Translate only a recognized category-reference failure to a conflict; unrelated persistence failures must remain explicit errors.

### User ownership validation

- Derive user ID from the authenticated JWT claim for every operation.
- Scope list, lookup, update, and delete queries by user ID.
- Never accept `userId`, `SourceTemplateKey`, or persistence identifiers in request DTOs.
- Treat another user's category ID as not found; do not reveal its existence.

### BucketType and transaction capabilities

- Accept only a defined `BucketType`; allow `SupportsExpense`, `SupportsIncome`, or both, but never neither.
- Enforce the domain's existing name/icon required and length constraints (name 50 characters maximum; icon 10).
- Proposed V1: allow changing `BucketType` only if no transaction references the category. If used, return a validation/conflict response; this prevents historical budget reclassification. This rule must be confirmed before Phase 3.
- Supports flags may be edited subject to domain validation. They affect future category selection; they do not rewrite existing transactions.

## Migration Impact

### No migration required for this vertical slice

Read/create/update and hard-delete of unused categories use the existing Category columns and relationships. Transaction references already restrict deletion at the database level. No migration is required for the proposed V1 rules.

### Future migration candidates

- Category archive state (`IsArchived`, optionally `ArchivedAtUtc`) to hide categories from new transaction selectors while retaining history.
- Transaction-level BucketType snapshot if historical reports must preserve the classification that existed when a transaction was recorded.
- A database foreign key for `UserPreference.DefaultCategoryId`, if the relationship and deletion semantics are formally adopted.
- Separate category-budget/allocation data if per-category budgets enter scope.
- Additional indexes or materialized/read-model structures only if usage counts or high-volume query requirements are approved.

## Vertical Slice Completion Criteria

### User-visible behavior

An authenticated user can:

- View only their own categories, including loading, empty, error, filter, and search states.
- Create a category with a name, icon, BucketType, and at least one supported transaction type.
- Rename and edit the approved category fields without changing another user's data or losing template source identity.
- Delete an unused category after confirmation.
- Receive a clear conflict when trying to delete an in-use/default category or make a disallowed BucketType change.

The V1 page does not claim to show usage counts, category budgets, or default-category controls.

### Required tests

- **Backend unit:** domain validation, application ownership, create/update mapping, template-key preservation, delete checks, and conflict mapping.
- **Backend integration:** authenticated list/create/update/delete contract, cross-user isolation, validation status codes, in-use/default conflict behavior, and persisted-state verification.
- **Frontend:** page and dialog states, field validation, mutations, pending/error behavior, query invalidation, and conflict retention.
- **End-to-end:** verify list → create → edit → delete-unused against a real test API/database environment, plus an in-use delete conflict. The repository currently has no browser E2E runner/configuration; add this as a release gate only after an E2E harness is approved and available. Until then, backend API integration tests plus frontend Vitest flow tests are the available automated coverage, not a substitute claim of browser E2E.
