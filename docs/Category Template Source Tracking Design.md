# Category Template Source Tracking Design

## Purpose and Decision Context

This document defines how a user-owned Category can retain the identity of the static Category Template from which it was copied. It follows the stable-key catalog and user-owned-copy model described in [Category Template Design.md](./Category%20Template%20Design.md), [Category Template Copy Flow Design.md](./Category%20Template%20Copy%20Flow%20Design.md), and [Category Template Copy Integration Decision.md](./Category%20Template%20Copy%20Integration%20Decision.md).

The approved default templates remain `FOOD`, `TRANSPORT`, and `ENTERTAINMENT`. `SHOPPING` and `SALARY` remain unavailable for copying until their `BucketType` values are resolved.

### Policy alignment

The earlier [Category Template Design.md](./Category%20Template%20Design.md) says a default copy may be renamed. The later Copy Flow and Integration Decision documents state that defaults may be deleted but may not be renamed. This design follows the later policy:

- Default copies may be deleted.
- Default copies may not be renamed.
- Template changes do not silently update existing User Categories.

The earlier document should be reconciled in a separate documentation task; it is not changed here.

## 1. Why `Category.Name` Cannot Identify Template Source

Category name is user-facing data, not a stable identity:

- A User can create a custom Category with the same name as a Template. Name matching would incorrectly treat that custom Category as the Template copy.
- Names can be localized, edited in the catalog, or otherwise changed independently of the stable Template key.
- The current Category update flow permits renaming and has no provenance marker; after a rename, a retry could create another copy under the original Template name.
- The database currently indexes `(UserId, Name)` without making it unique. It neither proves Template origin nor reliably prevents concurrent duplicate creation.
- Physical deletion removes the Category row and its name, so a later initialization cannot know that the User intentionally deleted that default.

Names may be displayed and searched, but must not be used as the durable source identifier or idempotency key.

## 2. `SourceTemplateKey` Design

For the current Application static catalog, store the stable key as an optional property on Category:

```text
Category
{
    Id,
    UserId,
    Name,
    Icon,
    BucketType,
    SupportsExpense,
    SupportsIncome,
    SourceTemplateKey?
}
```

Rules:

- `SourceTemplateKey` is nullable.
- A custom Category has `SourceTemplateKey = null`.
- A Category copied from a static Template stores that Template's stable key, such as `FOOD`.
- The key does not depend on the display name or locale.
- A copied Category remains an independent User-owned Category. It stores its own name, icon, capabilities, and BucketType; the key records origin and does not create live inheritance from the catalog.
- Do not allow clients to choose or override the key during ordinary Category creation. The server-side copy flow obtains it from the canonical Template.

If the catalog later becomes database-backed, a `SourceTemplateId` FK can be considered. Retain a stable `TemplateKey` for application identity and avoid using mutable display data as a key.

## 3. Template Copy Flow

```text
Static CategoryTemplate
        ↓
ICategoryTemplateCopyService
        ↓
Create a new User-owned Category
        ↓
Category.SourceTemplateKey = Template.TemplateKey
```

For each approved Template, the copy service should:

1. Select only approved Template keys.
2. Verify that the Template has a valid `BucketType`.
3. Check source identity for that User, including any retained deleted/tombstone state.
4. If that User/template key already exists, skip creation; do not overwrite or duplicate the User's Category.
5. Otherwise create a Category with the User's `UserId`, the Template's Category values, and `SourceTemplateKey = Template.TemplateKey`.

The user-facing `Name` can still be checked for a product-defined collision message, but it does not establish that the Category came from the Template.

## 4. Delete and Reinitialization Behavior

### Decision: deletion does not trigger automatic recreation

If a User deletes a default Category, a later automatic initialization retry must **not** create it again. Deletion is an intentional User choice, not a missing initialization step.

### Preferred persistence behavior

Prefer a soft delete/tombstone that retains `SourceTemplateKey`:

- Normal Category reads and selection flows hide the deleted Category.
- The source key remains available to the copy service, so retry returns Skip.
- Historical Transactions can continue referring to the Category.
- If the User explicitly chooses to restore it, reactivate the same Category record rather than creating a second copy.

The current Category repository physically removes Categories, so this behavior requires future persistence and query changes. The current Transaction-to-Category restrictive relationship also means a Category referenced by Transactions cannot simply be hard-deleted.

### If physical deletion must remain

A hard-deleted Category loses its source key. In that case, add a durable per-User Template provisioning/deletion ledger, keyed uniquely by `(UserId, TemplateKey)`, to retain the deleted state. The copy service must consult this ledger before creating a Category.

Do not use a process-local cache or an onboarding-completed flag alone as a substitute: neither reliably records which individual Template was deleted.

## 5. Rename Behavior

Default Categories may be deleted but may not be renamed. A source key remains necessary even with this restriction because it:

- Identifies which Categories are subject to the no-rename rule.
- Supports reliable per-User/template idempotency.
- Distinguishes a copied default from a custom Category that happens to have the same name.
- Preserves identity if the Template's display name changes in a future catalog version.

The Category update flow should reject a name change when `SourceTemplateKey` is present. The key itself must not be cleared by a normal Category update. Other editable properties may follow the existing Category policy; edits must not modify the source Template.

## 6. Migration Impact

This design requires a future persistence migration before reliable automatic provisioning is integrated.

### Category source column

- Add nullable `SourceTemplateKey` to Categories.
- Existing Categories remain `NULL`; do not infer origin from names, icons, or other field combinations.
- Only newly copied Categories write a source key.
- Custom Category creation continues to leave the field null.

### Uniqueness and deletion state

Add a uniqueness rule for one User/Template key. On SQL Server, if the key is stored directly on Category and custom rows may have null keys, use an appropriate filtered unique index on `(UserId, SourceTemplateKey)` for non-null keys. Retain the key on soft-deleted copies so the uniqueness rule also prevents accidental re-provisioning.

If Categories are physically deleted, use a separate unique per-User/template state record to preserve the deletion tombstone; `SourceTemplateKey` on Category alone cannot survive a hard delete.

### Compatibility and backfill

- Do not backfill existing Categories. Their source is unknown, even when their names match a Template.
- Do not change `BucketType`, Category ownership, or Transaction references as part of this source-tracking migration.
- Update Category repository reads so deleted copies are hidden where appropriate, while retaining historical Transaction display and source-state lookup behavior.
- Add the source key only through server-side template copy logic; do not add it to ordinary Category Create/Update API payloads.

## Recommended Decision Summary

Use nullable `Category.SourceTemplateKey` for static-catalog provenance. Do not identify copies by name. Keep the key stable through edits and soft deletion; do not rename a default copy; and do not automatically recreate a deleted default. Existing Categories remain unlinked, with no name-based migration backfill. If physical deletion is retained, a separate per-User/template tombstone is required.
