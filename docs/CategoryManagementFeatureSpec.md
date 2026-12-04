# Category Management Feature Specification

Status: proposed V4 vertical slice  
Reviewed: 2026-12-03

This specification uses the scope in [DashboardV4FeatureIntent.md](./DashboardV4FeatureIntent.md) and the first-slice recommendation in [V4FeatureImplementationOrder.md](./V4FeatureImplementationOrder.md). It distinguishes current implementation from proposed behavior; it does not authorize production-code changes.

## 1. Feature Goal

### User problem solved

Users need to organize income and expense transactions with categories that reflect their own terminology and budget classification. They need to inspect and maintain those categories without losing transaction history or changing another user's data.

### V1 scope boundary

- List the authenticated user's categories.
- Create, edit, and delete categories using existing fields:
  - Name
  - Icon
  - Bucket type
  - Supports expense
  - Supports income
- Filter and search the list.
- Explain the effect of editing or deleting a category that is already referenced by transactions.

The existing Category entity already contains the core editable fields and validation. The current V4 page already supports listing, filtering, searching, and editing, but does not yet expose create/delete flows.

### Non-goals

- Category usage counts, spending history, or historical trends.
- Per-category budget limits, recommendations, or budget-mode onboarding.
- Default account/category preference management.
- Category import/export or system-wide categories shared between users.
- Reassigning existing transactions to another category.

## 2. User Flow

1. User opens **Dashboard V4 → Categories**.
2. The page loads categories belonging to the authenticated user and displays loading, empty, or error state.
3. User filters by supported transaction type and searches by name.
4. User creates a category by entering a name, choosing an icon and bucket type, and selecting at least one supported transaction type.
5. User edits those same fields. The UI explains that changing a category name/icon affects how linked historical transactions are displayed; changing bucket type may also affect historical budget totals.
6. User requests deletion:
   - V1 recommendation: delete only when no transactions reference the category.
   - If transactions reference it, explain that it cannot be deleted and preserve the category/history. Archiving is a separate future option requiring a data-model change.
7. After a successful mutation, the list refreshes. Transaction selectors use the updated category list on their next query.

## 3. Backend Design

### API endpoints

Keep the existing `/api/categories` resource path and authenticated-user semantics:

| Method and path | Purpose | Proposed response |
|---|---|---|
| `GET /api/categories` | List the authenticated user's categories. | `200` with category read DTOs. |
| `POST /api/categories` | Create a category for the authenticated user. | `201` with the created category DTO. |
| `PUT /api/categories/{id}` | Update an owned category. | `204` on success. |
| `DELETE /api/categories/{id}` | Delete an owned, unreferenced category. | `204` on success; `409` if in use or otherwise not deletable. |

These routes already exist in `CategoryController`, but GET uses `IV4CategoriesService` while mutations use the older `ICategoryService`. The frontend API helper already exposes CRUD methods, but the V4 page currently wires only update.

### Controller responsibility

- Bind and validate HTTP input shape; translate Application outcomes to HTTP status codes.
- Obtain `userId` from the authenticated JWT claim (`User.GetUserId()`).
- Never accept `userId` from request DTOs or query parameters.
- Do not query or mutate repositories directly.
- Map known validation, not-found, and conflict outcomes; do not allow an FK violation to become an unhandled generic server error.

### Application service / use case

Use one category-management Application boundary for list/create/update/delete. Prefer consolidating the current `ICategoryService` CRUD behavior with the V4 read contract rather than creating duplicate category services.

Responsibilities:

- Apply domain validation through `Category.UpdateDetails` and the Category constructor.
- Enforce ownership by loading categories with both category ID and user ID.
- Apply the chosen deletion rule and keep the default-category preference consistent.
- Return stable read/write DTOs or application results independent of HTTP.

Do not add a separate abstraction for each page operation unless the use case later needs distinct orchestration.

### Repository and query requirements

The current `ICategoryRepository` supports user-scoped list and lookup, add/remove, and save. Extend it only for concrete requirements:

- Determine whether a category is referenced by transactions before deletion.
- Read categories in a stable order and return the fields needed by the V4 contract.
- If deleting the currently selected `UserPreference.DefaultCategoryId`, either clear that preference in the same Application operation/transaction or reject deletion with a clear conflict.
- Retain the database FK restriction as the final protection against a transaction being added concurrently with deletion.

Usage counts and historical spend aggregates are explicitly outside V1.

### DTO design

Read DTO:

```text
id
name
icon
bucketType
supportsExpense
supportsIncome
createdAt
```

Create/update request:

```text
name
icon
bucketType
supportsExpense
supportsIncome
```

Do not include `userId`, `SourceTemplateKey`, persistence fields, or budget totals in client input. The existing entity validates non-empty name/icon, maximum lengths (50/10), a defined bucket type, and at least one supported transaction type.

## 4. Data Rules

### User ownership

- Every list query is scoped to the claim-derived user ID.
- Every update/delete lookup uses both category ID and user ID; an ID owned by another user must not be modified.
- A create operation assigns the user ID from the authenticated context, not the request body.

### Default categories

- Onboarding currently copies a small template set into each user's category table. These are ordinary user-owned Category rows identified by `SourceTemplateKey`; they are not immutable system rows.
- Editing a seeded category should preserve its `SourceTemplateKey`.
- Category defaults for quick-create are a separate `UserPreference.DefaultCategoryId` concern; the Category entity has no `IsDefault` flag.
- V1 deletion must account for a category selected as the user's default. Clear that preference atomically or reject deletion; do not leave a dangling default ID.
- Deleting a seeded category does not trigger automatic recreation in this feature. Initialization remains the only template-copy flow.

### Category lifecycle and deletion strategy

The current model has no archive flag. Transactions reference categories with `DeleteBehavior.Restrict`; therefore referenced categories cannot currently be hard-deleted. The current `CategoryService.DeleteAsync` attempts removal without first translating this case into a user-facing conflict.

**V1 recommendation:** keep categories active-only and allow hard deletion only when no transaction references the category. Return a conflict for a category in use. This requires no schema migration.

**Future archive option:** if users must hide categories that have transaction history, add an archive state (for example `IsArchived` and optionally `ArchivedAtUtc`) via migration. Archive should remove a category from new-transaction selectors while retaining it for historical display and reporting. That change must also:

- Separate active-category list queries from queries needed for historical reads.
- Ensure template-copy idempotency still recognizes archived rows with `SourceTemplateKey`.
- Define how a default preference pointing to an archived category is handled.
- Update transaction creation/default resolution to reject archived categories for new transactions.

### Transaction impact

- Category names/icons are resolved through the category relationship, not snapshotted on each transaction. Editing them can change the display of historical transactions.
- Budget Radar uses the category's current `BucketType` when aggregating historical expenses. Changing a used category's bucket type can therefore reclassify past totals.
- Before implementation, confirm whether V1 permits retroactive bucket changes with a warning or should reject bucket changes once used. Preserving historical classification would require transaction snapshots and is outside this slice.

## 5. Frontend Design

### Route

Use the existing `/dashboard-v4/categories` route inside the current authenticated and category-initialization route guards. Do not add a parallel unauthenticated route.

### Page responsibility

The page coordinates list presentation and user intent: filter, search, open create/edit dialogs, request deletion, and display mutation outcomes. It should not implement ownership or business validation that belongs in the backend/domain.

### Query and mutation flow

- Use the existing category query/API path for list data.
- Add create and delete mutations to the existing category API client; retain update.
- On success, invalidate/refetch the category query so the page and transaction selectors observe the change.
- Do not optimistically remove an item before the server confirms deletion.
- Do not show usage counts or budget values until the API supplies them.

### Component boundaries

- `CategoriesPage`: query orchestration, filter/search state, and create/edit/delete actions.
- `CategoryList` / category item: render category data and actions.
- `CategoryFormDialog`: shared create/edit form and field validation.
- `DeleteCategoryDialog`: confirmation, explaining the effect and any in-use conflict.
- Reuse existing shared V4 cards, filters, and query keys where appropriate; avoid adding abstractions for single-use trivial components.

### Loading and error states

- Loading indicator while the category list is pending.
- Empty state when the user has no categories.
- Search/filter empty state distinct from no categories.
- Retry action for list-load failures.
- Disable form actions while saving; keep the dialog open on mutation failure.
- Display validation errors for invalid fields.
- Display a clear conflict when the category is referenced or is a protected default.
- Announce successful create/update/delete and refresh dependent queries.

## 6. Test Plan

### Backend unit tests

- Category construction/update rejects invalid name, icon, bucket type, and both capability flags being false.
- Application service assigns the authenticated user's ID and maps all editable fields.
- Update/delete cannot load or mutate a category owned by another user.
- Delete handles in-use and selected-default cases according to the agreed policy.
- Editing a seeded category preserves its `SourceTemplateKey`.

### Backend integration tests

- Authenticated list/create/update/delete endpoints return the agreed DTOs and status codes.
- Request bodies cannot choose another user's owner ID.
- Cross-user IDs do not expose or mutate categories.
- Deleting a category referenced by a transaction returns the documented conflict and preserves data.
- Default preference is cleared or deletion is rejected atomically.
- Category updates are visible through transaction/report reads as specified.

### Frontend component tests

- List, filtering, search, empty/loading/error states.
- Create/edit forms render values and validation errors correctly.
- Delete confirmation and in-use conflict behavior.
- Mutation pending state disables duplicate submissions.

### Frontend flow tests

- Load → create → list refresh.
- Load → edit → list refresh and preserved bucket/capability values.
- Load → delete unused category → list refresh.
- Delete in-use category → show conflict and retain the category.
- Verify queries and forms do not send a user ID supplied by the UI.

## 7. Risks and Decisions Before Coding

### Existing legacy `CategoryService` conflict

The current controller combines `IV4CategoriesService` for reads and `ICategoryService` for mutations. The V4 page also has a separate read DTO while the legacy service returns `CategoryDto`. Before coding, select one coherent Application contract and avoid maintaining duplicate validation/mapping paths.

### Migration requirements

- **Core CRUD with hard-delete-only-if-unused:** no new migration is required.
- **Archive support:** migration required for archive fields and query behavior; this expands the first slice and must be approved explicitly.
- **Usage counts/category budgets:** require additional query/domain/API design and are deferred from this slice.
- No migration should be added solely to rename or duplicate existing Category fields.

### V4 architecture violations to avoid

- Do not put repository access or ownership decisions in the Controller or React page.
- Do not trust a client-supplied user ID.
- Do not duplicate the Category entity or CategoryService merely to label an endpoint “V4”.
- Do not let category CRUD take responsibility for budget-mode onboarding, recommendations, or transaction creation.
- Do not return fabricated metrics to make the mockup appear complete.

### Decisions requiring confirmation

1. Confirm V1 uses hard delete only for unused categories, with `409` for categories referenced by transactions; defer archive unless explicitly required.
2. Confirm whether changing `BucketType` on a used category is allowed with a retroactive-impact warning.
3. Confirm whether deleting a category selected as the default clears the preference or is rejected.
