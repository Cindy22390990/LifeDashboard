# Category Template Source Key Decision

## Context

This decision follows the static Template catalog and user-owned Category copy model in [Category Template Design.md](./Category%20Template%20Design.md), [Category Template Copy Flow Design.md](./Category%20Template%20Copy%20Flow%20Design.md), [Category Template Copy Integration Decision.md](./Category%20Template%20Copy%20Integration%20Decision.md), and [Category Template Source Tracking Design.md](./Category%20Template%20Source%20Tracking%20Design.md).

The current approved defaults are `FOOD`, `TRANSPORT`, and `ENTERTAINMENT`. The current catalog is Application-managed, not a database `CategoryTemplate` table. Default Categories are user-owned, deletable, and not renameable. Existing Categories must not be attributed to Templates based on their names.

## 1. Source Tracking Options

### Option A — Nullable `Category.SourceTemplateKey`

```text
Category
{
    Id,
    UserId,
    Name,
    ...,
    SourceTemplateKey?
}
```

Custom and existing Categories have a null key. A Category created from a static Template stores its stable key, for example `FOOD`.

### Option B — `CategoryTemplateMapping` table

A separate table records the association between a User-owned Category and its Template. A basic mapping could contain `CategoryId` and `TemplateKey`; a production design would also need to define User ownership, uniqueness, deletion state, and whether the mapping refers to a static key or a database Template ID.

If the Category can be physically deleted while the source history must remain, the table must work as a durable per-User Template ledger rather than only as a Category FK mapping. It would need to retain at least `UserId`, `TemplateKey`, and provision/deletion state, with a nullable or historical Category reference as appropriate.

## 2. Comparison

| Concern | Option A: Category column | Option B: Mapping table |
|---|---|---|
| Migration impact | Add one nullable column; optionally add a filtered unique index for non-null `(UserId, SourceTemplateKey)`. Existing rows remain null. | Create a table, keys/FKs, indexes, repository operations, and lifecycle rules. A durable deletion ledger needs more than a simple join table. |
| Query complexity | Source is available on the Category row; ordinary reads need no extra join. | Queries for default status, rename restrictions, or idempotency need a join or separate lookup. |
| Copy Service changes | Set the key when constructing the copied Category; query by User and key to skip existing copies. | Create and maintain Category plus mapping in a coordinated persistence operation; query the mapping to determine whether a copy exists. |
| Delete behavior | Soft deletion can retain the key and prevent automatic recreation. Physical deletion loses the key and requires a separate durable ledger. | A simple FK mapping may be deleted or block Category deletion. To preserve a deleted default, the mapping must be designed as a durable per-User template-state record. |
| Rename behavior | The Category update flow can inspect the key and reject name changes. | The update flow must query the mapping before allowing a name change. |

## 3. Decision: Is a Mapping Table Needed for Current Defaults?

**No.** The current defaults have a one-to-one, immutable provenance relationship to a small static catalog:

- Each copied Category comes from at most one Template.
- The source is a stable string key, not a database entity requiring a foreign key.
- No multiple-source relationship, mapping history, or independent mapping lifecycle is currently required.
- Provenance is needed directly when applying Category rules such as “default Categories cannot be renamed.”

A nullable `Category.SourceTemplateKey` is the smallest model that answers the current questions. A mapping table would add persistence and query complexity without representing a relationship that the current product needs.

The exception is if the product requires **physical deletion of the Category row while retaining a per-User deleted-template tombstone**. In that case, a dedicated per-User Template state/ledger may be justified. That is a distinct lifecycle requirement, not a reason to add a basic mapping table by default. The preferred current policy is soft deletion that retains `SourceTemplateKey`.

## 4. Migration Principles

When implementation is approved:

1. Add nullable `SourceTemplateKey` to Categories.
2. Do not backfill existing Categories. Their source is unknown, even when their names match a Template.
3. Only newly created Template Categories receive the canonical key from the server-side Copy Service.
4. Custom Category creation leaves the key null; clients do not choose or submit it.
5. Add a filtered unique index on `(UserId, SourceTemplateKey)` for non-null keys, if Category rows retain the key after soft deletion. This prevents duplicate copies while permitting multiple custom Categories with null source keys.
6. Preserve the source key on a soft-deleted default so initialization retries do not recreate it. If physical deletion is selected instead, design the separate tombstone ledger and its uniqueness rules before migration.

No schema or code changes are made by this decision document.

## Final Decision

Use **Option A: nullable `Category.SourceTemplateKey`** for the current static catalog. Do not create a `CategoryTemplateMapping` table for the current default-copy requirement. Keep existing Categories unlinked, and write the source key only when the server creates a new Category from a Template.
