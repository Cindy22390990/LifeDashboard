# Category Create Product Design Proposal

## Purpose and Scope

This document reviews a future Category Create flow against the current LifeDashboard architecture. It is a design proposal only: no code, migration, Budget, Radar, or Transaction behavior is changed here.

## Executive Recommendation

1. Keep `Category` user-owned. Use system-provided templates to create user-owned Category copies rather than sharing mutable system Category rows.
2. Keep the current `Category.BucketType` storage and API contract during the compatibility phase. Existing Budget, Radar, reporting, and transaction-related flows still read it.
3. Do not silently assign a `BucketType` when creating a category. Until the field is separated from Category, the Create flow must either present a clear, user-confirmed suggestion or remain unavailable for categories that cannot be assigned a meaningful value.
4. Put category defaults in a Category Template catalog and provision user copies through an idempotent application/onboarding flow. Do not use EF `HasData` to create rows that require per-user ownership.
5. Treat type and bucket recommendations as advisory. Start with a small deterministic rule catalog, not an AI integration or general-purpose rule engine.
6. Adopt the payload without `bucketType` only after a separate optional Budget assignment exists and every consumer has a compatible read path.

## 1. Current Responsibility Boundaries

### Category data and ownership

The current Category contains:

- `Id`
- `UserId`
- `Name`
- `Icon`
- `BucketType`
- `SupportsExpense`
- `SupportsIncome`
- `CreatedAt`

`UserId` is the current ownership boundary. The API obtains it from the authenticated user; it is not a client-supplied Create field. Category Create generates the ID and creation timestamp on the server.

`SupportsExpense` and `SupportsIncome` describe Category capabilities. At least one must be true. They are appropriate Category responsibilities; the actual type of an individual transaction remains the Transaction's responsibility.

### Budget responsibility currently embedded in Category

`BucketType` currently represents a budget-purpose classification, not a transaction capability. Nevertheless, it is required on Category, required by the current Create and Update DTOs, stored as a non-null integer, and validated by the Category Entity.

This is a current architectural coupling, not an isolated field:

- Budget Radar queries categories by `BucketType`.
- Report breakdowns read `BucketType`.
- Transaction repository queries can filter by it.
- Goal purchase logic reads it.
- The V4 Categories read model returns it.

References include [Category.cs](../LifeDashboard.Domain/Entities/Category.cs), [CategoryDtos.cs](../LifeDashboard.Application/Models/DTOs/CategoryDtos.cs), [BudgetRadarQueryRepository.cs](../LifeDashboard.Infrastructure/Repositories/BudgetRadarQueryRepository.cs), [ReportRepository.cs](../LifeDashboard.Infrastructure/Repositories/ReportRepository.cs), [TransactionRepository.cs](../LifeDashboard.Infrastructure/Repositories/TransactionRepository.cs), and [GoalPurchaseService.cs](../LifeDashboard.Application/Services/GoalPurchaseService.cs).

The current schema also requires both `UserId` and `BucketType`; `UserId` references Users. See [20261105015639_InitialCreate.cs](../LifeDashboard.Infrastructure/Migrations/20261105015639_InitialCreate.cs).

### Existing Create flow

`POST /api/categories` currently accepts:

```json
{
  "name": "早餐",
  "icon": "🍳",
  "bucketType": 1,
  "supportsExpense": true,
  "supportsIncome": false
}
```

The API validates the name and icon lengths, requires a valid `BucketType`, and rejects a Category with both support flags false. The service constructs the user-owned Category with the authenticated `userId`. See [CategoryController.cs](../LifeDashboard.Api/Controllers/CategoryController.cs), [CategoryService.cs](../LifeDashboard.Application/Services/CategoryService.cs), and [CategoryDtos.cs](../LifeDashboard.Application/Models/DTOs/CategoryDtos.cs).

On the frontend, [CategoryService.ts](../LifeDashboard.Web/src/infrastructure/api/CategoryService.ts) and [categoryStore.ts](../LifeDashboard.Web/src/application/stores/categoryStore.ts) retain generic Create support. The V4 [CategoriesPage.tsx](../LifeDashboard.Web/src/presentation/pages/dashboard-v4/categories/CategoriesPage.tsx) currently has no Create UI.

### Main current constraint

The desired Create request without `bucketType` cannot be safely persisted under the current model: the Entity and database require a valid value, and downstream code reads that value. Assigning `Living` or another enum value as an invisible fallback could misclassify the Category and affect existing calculations.

## 2. Default Category Design Options

### Option A — Create initial Category rows for each User

Each user receives independent Category rows, for example Dining, Transport, Shopping, Entertainment, and Salary.

**Advantages**

- Fits the current non-null `Category.UserId` and user-scoped repository queries.
- Users can rename or edit their own defaults without changing another user's data.
- Existing Category GET, Update, and Transaction ownership checks can continue to use user-owned rows.
- Does not require shared-category authorization rules.

**Disadvantages**

- Duplicates the default rows for every user.
- Updating the default catalog does not automatically update existing users' copies.
- A stable way to identify a default-derived row is needed if the UI shows a default badge or onboarding must be idempotent.
- Existing users need a separate, carefully controlled provisioning decision.

**Migration impact**

Creating per-user rows does not inherently require a schema migration if the defaults are only provisioned and never need to be identified later. If the application must track origin or prevent duplicate provisioning, add a nullable template/source key and an appropriate per-user uniqueness constraint. Do not infer that existing rows are defaults solely from their names.

**API impact**

Category CRUD can remain user-scoped. The onboarding application flow creates the user's copies using the same domain rules. The client must not choose another user's owner ID.

### Option B — Shared System Category rows

Users read and use global Category rows alongside their own custom rows.

**Advantages**

- One shared record per system default.
- A catalog change can be applied centrally.
- No per-user copies are required for an unchanged default.

**Disadvantages**

- Conflicts with the current required `UserId` and its User foreign key.
- Current `GetAllAsync` and `GetByIdAsync` only query rows owned by the current user.
- A user must not be allowed to edit or delete a shared row for everyone.
- If users can customize a shared default, a clone-on-write or per-user override model is needed.
- Transaction Category ownership and the existing user-scoped validation path must distinguish globally shared from user-owned records.

**User modification flow**

A shared row cannot be edited in place by an ordinary user. Either:

1. Copy the system row to a user-owned Category before editing; or
2. Store a per-user override and resolve it whenever the Category is read.

The second option adds resolution and precedence rules to every consumer. The first is safer but becomes a copy/template model.

**Repository and migration impact**

The current repository would need to return both global and user-owned rows and enforce different read/write/delete permissions. The schema would need an ownership discriminator and likely nullable `UserId`, or a separate global catalog table. This affects indexes, API authorization, and transaction-category validation. It is a substantially larger change than adding Create UI.

### Option C — Category Template catalog, with user-owned copies

Keep Category rows user-owned and introduce a distinct catalog of defaults from which user categories are created.

**Possible template fields**

- Stable `TemplateKey`
- Localized display name or localization key
- Icon
- Suggested `SupportsExpense` / `SupportsIncome`
- Optional suggested `BucketType` during the compatibility phase
- Sort order, active flag, and catalog version

A user Category is created by copying the selected template's current values. It remains an ordinary user-owned Category after creation; template updates do not silently overwrite a user's edits. A nullable source/template key can be retained when the product needs a default badge, idempotent provisioning, or a controlled upgrade path.

**Advantages**

- Separates globally maintained defaults from user-owned data.
- Supports user editing without cross-user effects.
- Keeps existing user-scoped Category repository behavior.
- Allows onboarding to be idempotent by stable template key rather than display name.
- Provides a clear source for initial Create suggestions.

**Disadvantages**

- Adds a catalog and a provisioning flow.
- A policy is needed for how new or revised templates affect existing users.
- Tracking template provenance requires a migration if it is stored on Category.

**Clean Architecture fit**

This fits the current architecture well. An Application onboarding/provisioning service can orchestrate template retrieval and Category creation through repository interfaces. Infrastructure can persist templates or provide a static catalog. Templates need not become a complex Domain aggregate unless they acquire lifecycle or business rules of their own. EF `HasData` may seed global template rows; it should not seed user-owned Category rows with per-user IDs.

### Recommended option

Use **Option C to provision Option A records**: keep one shared template catalog, then create a user-owned copy for each user. This provides default categories without making shared Category rows mutable or weakening the current ownership boundary.

For default protection, do not add `IsSystemCategory` and `CanDelete` without a defined policy. If the UI needs a default badge or deletion protection, track template origin and derive the relevant behavior from that single source. Add an explicit protection field only if the product policy cannot be derived from origin.

`CreatedBy` is not needed for normal user-owned Categories: `UserId` already identifies the owner. Add a separate actor/audit field only if administrators or other actors will create categories on a user's behalf.

## 3. Category Create API Design

### Current compatible contract

For now, retain the existing request shape, including `bucketType`. This is the only shape that reliably satisfies the current Entity, database, and downstream consumers:

```json
{
  "name": "早餐",
  "icon": "🍳",
  "bucketType": 1,
  "supportsExpense": true,
  "supportsIncome": false
}
```

The Create UI can show a suggested BucketType, but must make clear that it is an assignment used by the current system and let the user confirm it. Do not silently assign a hidden enum default.

### Desired future contract

After Budget assignment is represented independently, Category Create can omit the Budget field:

```json
{
  "name": "早餐",
  "icon": "🍳",
  "supportsExpense": true,
  "supportsIncome": false
}
```

Budget assignment can then be an optional separate operation, for example:

```http
PUT /api/budget/categories/{categoryId}/assignment
```

with no assignment represented by no setting (or an explicit delete/unassign operation). This avoids requiring a Budget choice when a user is only using ordinary bookkeeping.

### Backward compatibility

Do not remove `bucketType` from the existing endpoint while old clients and current consumers depend on it. A safe sequence is:

1. Keep accepting the existing request and response.
2. Introduce the optional Budget assignment model and migrate existing data without guessing.
3. Update all readers and writers to use the assignment model or a deliberate compatibility projection.
4. Add or version a Create contract that omits `bucketType`.
5. Deprecate the legacy field only after the downstream consumers are migrated.

Until then, a request without `bucketType` must not be represented as a valid no-Budget Category unless the backend also adds a supported storage/compatibility path. That work is not compatible with changing only the Category Create screen.

## 4. New Category Guidance

### Where suggestions belong

The UI should display and allow users to change suggestions; it should not be the authoritative owner of the rules. A small Application-layer advisor is a better initial home because the suggestions include `BucketType`, must be consistent across clients, and interact with the persisted Create contract. The advice logic can move behind a Budget-facing interface after the Budget boundary is separated.

The suggestion must remain advisory:

- Never save a suggestion without user confirmation.
- Show the suggested capability flags and BucketType separately.
- Explain the reason or matching rule.
- Allow the user to override the suggestion.
- If no rule matches, ask the user to choose instead of silently falling back.

### Is a Rule Engine needed?

No. Start with a small deterministic rule catalog (normalized keywords and explicit outcomes), such as food-related terms suggesting Expense and `Living`. Include a confidence or “suggestion available” result. Keep rules explicit and unit-testable. A general-purpose rule engine, machine learning, or external AI service is unnecessary for the initial release.

Because BucketType is currently mandatory, guidance for an income-only category such as Salary cannot safely imply “no Budget assignment.” The current system has no no-assignment value. Either ask for a user-confirmed legacy BucketType during the compatibility phase or defer that case until the Budget assignment split; do not silently choose a bucket.

### Possible advisory response

```json
{
  "supportsExpense": true,
  "supportsIncome": false,
  "suggestedBucketType": 1,
  "confidence": "medium",
  "reason": "名稱符合餐飲相關規則"
}
```

This response is a proposal, not a persisted Category or a guarantee. A future endpoint such as `POST /api/categories/suggestions` can return it. The Create endpoint should still validate and persist the values explicitly accepted by the user.

## 5. Migration and Compatibility Considerations

### Default templates

- A template catalog can be added independently of the Category table.
- If Category needs provenance, add a nullable template key and backfill existing rows as user-created/unknown only by an explicit policy; do not infer defaults from names.
- Provisioning should be idempotent and should not create duplicate defaults if registration or onboarding retries.
- Existing users should not receive new categories unexpectedly without an explicit rollout decision.

### Separating BucketType

If the product adopts `CategoryBudgetSetting`:

1. Inventory existing Category BucketType values and all consumers.
2. Add an optional assignment table keyed to Category, with at most one assignment per Category if the product keeps the single-bucket rule.
3. Preserve existing BucketType values during backfill; review categories whose capability is income-only before deciding whether an assignment should exist.
4. Migrate Budget Radar, reports, transaction repository filters, goal purchase behavior, and read models to the new assignment source.
5. Retain a compatibility read path during rollout.
6. Drop `Category.BucketType` only after all consumers and clients have moved.

No Budget, Radar, or Transaction changes are proposed for the current design-analysis phase. They are unavoidable dependencies for eventually removing the field safely.

## 6. Recommended Roadmap

### Phase 0 — Product decisions

- Confirm whether default categories can be renamed, edited, and deleted.
- Decide whether modified defaults keep a default badge and how future template revisions affect existing users.
- Confirm what to do when a suggestion is uncertain.
- Confirm whether a Budget assignment is mandatory during the compatibility phase.
- Align `DashboardV4FeatureIntent.md` with the chosen Category/Budget boundary.

### Phase 1 — Default catalog and provisioning design

- Define stable template keys and initial localized templates.
- Define idempotent provisioning for new users.
- Decide whether existing users receive defaults and how that operation is resumed safely.
- Keep each resulting Category owned by its user.

### Phase 2 — Compatibility-first Create API and guidance

- Preserve the current Create contract and required BucketType.
- Add advisory rules for capability and BucketType suggestions.
- Build Create UI that shows the suggestion, requires at least one capability, allows editing the suggestion, and confirms the legacy Budget assignment.
- Do not accept client-supplied owner or system-protection fields.

### Phase 3 — Optional Budget assignment

- Design and migrate the separate assignment model.
- Update all current BucketType consumers through separately scoped tasks.
- Introduce the Create payload without `bucketType` only after the compatibility path is verified.

### Phase 4 — Default Category lifecycle

- Add default-origin display and deletion/update rules only after the product policy is confirmed.
- Add API and migration tests for user isolation, idempotent provisioning, template-derived categories, and legacy BucketType compatibility.

## Current Decision

The safest near-term path is **user-owned default copies from templates, a compatibility-first Create API that still includes a user-confirmed `bucketType`, and simple backend advisory rules**. The target payload without `bucketType` is a later contract change, not something the current Category Create UI can safely use by itself.
