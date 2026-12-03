# Category Template Design

## Purpose

Define a design for providing common starting categories while keeping each Category owned and editable by its User. This is a design document only; it does not change application code, API contracts, or database schema.

## Current Architecture

The current [Category](../LifeDashboard.Domain/Entities/Category.cs) is user-owned:

- `UserId` identifies the owner.
- Category data includes `Name`, `Icon`, `BucketType`, `SupportsExpense`, `SupportsIncome`, and `CreatedAt`.
- There is no shared System Category or Category Template mechanism.

The [CategoryRepository](../LifeDashboard.Infrastructure/Repositories/CategoryRepository.cs) scopes reads and writes by `UserId`. The current [registration flow](../LifeDashboard.Application/Services/AuthService.cs) creates a User but does not initialize Categories.

The existing Category Create contract requires a valid `BucketType` in addition to name, icon, and at least one supported transaction type. See [CategoryDtos.cs](../LifeDashboard.Application/Models/DTOs/CategoryDtos.cs) and [CategoryController.cs](../LifeDashboard.Api/Controllers/CategoryController.cs).

## 1. Category Template Model

### Option A — Application static catalog

Keep the small default catalog as versioned Application configuration, for example:

| Key | Name key | Icon | Supports Expense | Supports Income | Legacy BucketType |
|---|---|---|---:|---:|---|
| `dining` | `category.dining` | 🍱 | true | false | Product-approved value |
| `transport` | `category.transport` | 🚇 | true | false | Product-approved value |
| `shopping` | `category.shopping` | 🛍️ | true | false | Product-approved value |
| `entertainment` | `category.entertainment` | 🎮 | true | false | Product-approved value |
| `salary` | `category.salary` | 💰 | false | true | Unresolved under current model |

The table is illustrative. The `BucketType` values must be decided rather than inferred from the labels.

**Advantages**

- No Template table or database migration is needed.
- Easy to review and version alongside application changes.
- Appropriate while the catalog is small, stable, and controlled only by developers.

**Disadvantages**

- Updating templates requires deploying the application.
- Admin-managed templates, localization workflows, activation dates, or per-template rollout are awkward.
- A persistent `SourceTemplateId` cannot be a database foreign key to an in-memory catalog.

**Migration impact**

No schema migration is required for the catalog itself. If Categories must retain provenance, add a nullable stable source key to Category. Alternatively, track initialization completion separately. Do not rely on category names to detect copies.

### Option B — Database `CategoryTemplate` table

Create a separate global catalog, not shared Category records. A possible model is:

- `Id`
- `Key` (stable and unique)
- `NameKey` or localized display data
- `Icon`
- `SupportsExpense`
- `SupportsIncome`
- `BucketType` for compatibility with the current Category model
- `SortOrder`
- `IsActive`
- Optional `Version`

**Advantages**

- Templates can be enabled, retired, or managed without deploying application code.
- A stable template ID can be referenced by copied Categories.
- Supports future administrative tools and catalog versioning.

**Disadvantages**

- Requires a migration, persistence mapping, repository, and lifecycle rules.
- Requires careful localization and template-version behavior.
- Adds operational complexity before the product has demonstrated a need for a dynamic catalog.

**Migration impact**

Create a `CategoryTemplates` table with a unique key and seed approved templates. If copy provenance is required, add a nullable `SourceTemplateId` to Categories and a foreign key/index. Existing Categories should remain unlinked unless their source is known; do not match them to templates by name.

### Recommendation

Start with **Option A** if the initial set is small and application-managed. Move to Option B only when templates need runtime administration, localization management, or controlled versioning.

Regardless of storage, keep templates separate from Category rows. A template is a recipe for creating a Category; it is not a Category shared by every user.

## 2. User Category Initialization Flow

Recommended flow:

```text
User registration
      ↓
Persist User
      ↓
Application onboarding / category initialization
      ↓
Read approved templates
      ↓
Create User-owned Category copies
      ↓
User edits or adds their own Categories
```

### Idempotency

Initialization must be idempotent. A retry must not create another copy of every default. Prefer a stable template key and either:

- A nullable source-template key on each Category, with a unique `(UserId, SourceTemplateKey)` constraint for defaults; or
- A per-user initialization record if Category provenance is intentionally not stored.

Do not use the Category name as the idempotency key: users may rename a default, and names may be localized.

### Duplicate registration and retries

The existing registration path already checks whether a username exists, but initialization must also handle retries after the User has been persisted. A unique username constraint should remain the final concurrency guard. Category provisioning should independently detect an existing copy by stable template identity.

### Initialization failure and recovery

Prefer creating the User and initial Categories in one transaction where the existing persistence architecture supports it. If that is not practical, persist an initialization status and make provisioning safely retryable. Do not leave an account permanently marked initialized when only some templates were copied.

For existing Users, use a separate opt-in or controlled backfill process. Do not automatically classify their current Categories as defaults based on names.

## 3. Template-to-Category Relationship

### `SourceTemplateId` / source key

The Category copy does not need a live dependency on the Template to function. It should retain its own name, icon, capability flags, and current BucketType value so user changes are independent.

Store provenance only if the product needs one or more of:

- A “default category” badge.
- Idempotent initialization tied to each template.
- A future preview of newly added or changed defaults.
- Reporting which template created a Category.

For a static catalog, a nullable `SourceTemplateKey` is sufficient; for a database catalog, use nullable `SourceTemplateId` with a foreign key. If no provenance is needed, avoid adding a Category field and use an explicit per-user initialization record instead.

### Template updates

Do not automatically overwrite existing User Categories when a Template changes. A copied Category may have been renamed or otherwise modified. New or revised defaults should affect new Users; existing Users can be offered an explicit preview-and-apply flow later.

## 4. Default Category Policy

Recommended initial policy:

- **Deletion:** Allow Users to remove their own default copies, subject to existing transaction references. A Category referenced by a Transaction cannot simply be hard-deleted under the current restrictive relationship; the product must decide whether to block deletion, reassign transactions, or introduce archival behavior.
- **Name and icon:** Allow the User to change them. The Template remains unchanged.
- **Capability flags:** Allow editing, while preserving the invariant that at least one of Expense or Income remains enabled.
- **Template updates:** Apply only to future copies by default. Never silently overwrite existing User Categories.
- **Default badge:** Show only when provenance is stored or initialization records can reliably provide it. Do not infer it from the current name.

Because defaults are User-owned copies, there is no need for a global `IsSystemCategory` flag on Category. If deletion protection is later required, define that policy explicitly and derive it from a single provenance/protection source rather than storing conflicting flags such as `IsSystemCategory` and `CanDelete`.

## 5. BucketType Compatibility Strategy

### Short term

Keep `Category.BucketType` and the existing Create API contract unchanged. Current Category storage requires a valid BucketType, and existing Budget, Radar, reporting, and other application paths read it. Template copies must therefore carry a valid, product-approved BucketType during this compatibility phase.

The template's BucketType is not merely display metadata today: when copied, it becomes the Category's actual persisted value consumed by existing logic. Do not silently substitute `Living` or another enum value.

### Pure income categories

The current model has no “no Budget assignment” value. A pure income template such as Salary cannot safely be assigned an arbitrary BucketType just to satisfy the field.

Until the model is decoupled:

1. Do not provision a pure-income template automatically unless a product-approved legacy mapping exists; or
2. Require an explicit, visible compatibility decision and communicate what the selected value means.

The long-term solution is an optional Budget assignment separate from Category. That is a later schema and consumer migration, not part of this Template design.

## 6. Future API Concepts

These are conceptual only and do not alter the current API contract.

### Read templates

```http
GET /api/category-templates
```

Returns active templates and their suggested capabilities. During the compatibility phase, it may also expose the approved legacy BucketType needed to create a valid Category.

### Initialize defaults

Automatic initialization should normally be an Application onboarding operation, not a public endpoint that allows a client to choose another User ID.

### Copy a selected template

If Users can select a template interactively:

```http
POST /api/categories/from-template/{key}
```

The server loads the canonical template, obtains `UserId` from authentication, creates a new User-owned Category copy, and returns that copy. The client must not submit or override the owner ID. A duplicate request should be handled idempotently or return a clear conflict, according to the chosen uniqueness policy.

### Create a custom Category

Keep the current `POST /api/categories` contract during compatibility. A future contract without `bucketType` must wait until Budget assignment is represented independently and existing consumers have a compatible read path.

## 7. Migration Checklist

Depending on the chosen implementation:

1. **Static catalog, no provenance:** No Template schema migration.
2. **Static catalog with provenance:** Add nullable source key to Categories and the selected index/constraint.
3. **Database catalog:** Add `CategoryTemplates`, unique template keys, approved seed data, and optionally nullable `Categories.SourceTemplateId`.
4. **Existing Categories:** Leave source unknown unless verified. Do not backfill by matching display names.
5. **BucketType:** No change in this phase. A future split requires its own migration, data review, and coordinated updates to every consumer.

## 8. Implementation Task Outline

1. Approve the initial template list, locale strategy, and each template's transaction capabilities.
2. Resolve a valid legacy BucketType for every template, especially pure income templates; defer any template without a defensible value.
3. Choose static catalog or database table based on who owns template updates and how often they change.
4. Decide whether provenance is required for badges, idempotency, or future updates; add no field if those needs can be met by an initialization record.
5. Implement an idempotent Application provisioning flow after User persistence, with transaction or retry semantics.
6. If Users can pick templates, add a template read API and server-side copy operation; otherwise keep initialization internal.
7. Test retry behavior, ownership isolation, template edits not leaking between Users, and compatibility with the existing BucketType consumers.
8. Plan Budget assignment separation independently before changing the Create payload to omit BucketType.

## Recommended Design Summary

Use a separate, initially static Category Template catalog. During registration/onboarding, copy the approved templates into User-owned Category rows through an idempotent Application flow. Store source provenance only if needed for reliable default identification or future template updates. Keep the existing BucketType contract until a separate Budget assignment model and compatibility migration are ready; do not assign an arbitrary bucket to pure income Categories.
