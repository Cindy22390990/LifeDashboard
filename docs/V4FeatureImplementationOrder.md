# V4 Feature Implementation Order

Reviewed: 2026-12-03

## Recommendation

Implement **Category Management** first as a focused end-to-end vertical slice: list, create, edit, and delete a user's categories using the existing category fields and ownership rules.

This is the best first *new* slice because the domain model and CRUD service/API already exist, while the V4 page is only partially connected. Completing it provides a stable source of categories for transaction entry and a foundation for the more complex budget feature. Transactions are the most implementation-ready feature, but their V4 list/create flow is already substantially connected; they are better treated as the next slice to validate and close rather than the next new capability.

For this first slice, keep scope to category CRUD and the existing fields: name, icon, bucket type, expense support, and income support. Do not make category usage analytics or per-category budget recommendations a hidden requirement; those need additional read models and depend on transaction/budget work.

## Candidate Comparison

| Candidate | User value | Existing backend readiness | Missing domain model | API complexity | Frontend complexity | Dependencies |
|---|---|---|---|---|---|---|
| **Categories** | High: users need usable categories for transactions and budgets. | High for basic CRUD: `CategoryService` and authorized CRUD endpoints exist; V4 read service is already present. | Low for core CRUD: entity already has name, icon, bucket type, and income/expense capabilities. Usage counts and budget analytics are not covered. | Low–Medium: align existing V4 read and CRUD contracts; define referenced-category delete behavior. | Medium: list/filter/search/edit exist; create/delete UI and complete mutation flow remain. | Low; foundational for transactions and budgets. |
| **Transactions** | Very high: core daily workflow. | High: V4 list, create, quick-create, validation, and user-scoped reads exist. | Low for current list/create slice. | Medium: filtering, paging, account/category ownership, and mutation semantics. | Medium: list/filter/create are substantially implemented. | Accounts and categories. |
| **Accounts** | High: users need accounts to record transactions. | Medium–High: V4 account reader exists; create/update are available through existing account endpoints. | Low for the shown account fields. | Low–Medium: current V4 read and legacy mutation routes should be treated as one contract. | Medium: list, create, edit, and detail flows are substantially present. | Transactions for account detail history; foundational for transactions and goals. |
| **Goals** | High: supports saving and spending toward goals. | High: goal CRUD and deposit/purchase services and endpoints exist. | Low for current goal workflows. | Medium: preserve account ownership, balance, and concurrency rules. | Medium: list, create, and deposit are present; review the remaining intent interactions. | Accounts and transaction/balance operations. |
| **Reports** | Medium–High: helps users understand activity. | High for monthly report data. | Low for the current monthly summary/category breakdown; trend and export data may need additional models. | Low for monthly read; higher for the full intent's date ranges, trends, and export. | Medium: monthly report view exists; full intent includes more visualizations and periods. | Transaction data. |
| **Budget** | Very high: central to the V4 intent. | Low–Medium: Budget Radar is read-only; budget-mode setup and category amounts are not exposed by the current page/API. | High: budget mode, period baselines, and category budget settings need explicit domain/persistence design. | High: setup, period, category limits, recommendations, and aggregate reads. | High: setup flow, empty states, management dialogs, and recommendation UI. | Categories, payday/settings, fixed commitments, and transaction history. |
| **Fixed Commitments** | Medium: recurring costs improve planning. | Medium: CRUD endpoints/services exist. | Medium for the full intent: payment state and due/status behavior are not represented by basic commitment CRUD. | Medium–High for payment lifecycle beyond CRUD. | High: current V4 page is a placeholder. | Accounts and budget-period behavior, depending on scope. |
| **Settings** | Medium: supports personalization. | Medium: system settings and user preferences have backend services, but V4 settings UI is a placeholder. | Medium: depends on which preferences in the intent are included. | Medium: existing settings/preferences APIs need a coherent V4 contract. | High: multiple settings panels remain placeholders. | User preferences and any features they configure. |
| **Dashboard Home** | High visibility, but mostly an aggregate view. | Medium–High: V4 home and summary readers/services already exist. | Low for existing read models; missing widgets depend on their feature domains. | Medium–High because it aggregates several domains. | Medium: a populated page exists, but completeness depends on the source features. | Accounts, transactions, goals, and budget. |

## Recommended First Slice: Category Management

### Reasoning

- The core category data model already represents the editable fields shown in the V4 category dialog.
- Backend CRUD behavior and user-scoped lookup are already available, reducing domain and persistence risk.
- The V4 page currently reads, filters, searches, and edits categories, so the remaining work has a clear UI/API seam.
- Categories support transaction selection and budget attribution, making this work reusable by later slices.
- It avoids starting with Budget, whose setup and category-limit concepts are not currently represented by a complete write API.

### Required Backend Changes

- Reuse the existing `CategoryService` CRUD behavior and V4 category read model; do not create a duplicate category domain model.
- Make the V4 category contract coherent for list/create/update/delete, including consistent DTOs and status/error responses.
- Ensure all operations continue to derive the user ID from the authenticated JWT claim and restrict entity lookup to that user.
- Define and handle deletion when a category is referenced by transactions; do not treat a database constraint failure as a successful deletion.
- Keep category usage counts, historical spend aggregation, and recommendation calculations out of this slice unless explicitly added to scope.

### Required Frontend Changes

- Complete the category page's create and delete flows; retain the existing list, filter, search, and edit behavior.
- Connect mutations to the authorized category API and invalidate/refetch the category query after successful changes.
- Keep validation, loading, empty, conflict, and server-error states visible; do not display fabricated usage counts.
- Verify that the category form preserves bucket type and expense/income support through create and update.

### Risks

- The current controller combines a V4 read service with the existing category CRUD service. Without a deliberate contract, DTO drift can occur between reads and writes.
- Deleting a category referenced by transactions may be rejected by data constraints. The UI/API needs a clear conflict outcome.
- Duplicate-name behavior is not established by the current non-unique `(UserId, Name)` index; decide whether duplicates are allowed before promising uniqueness.
- The V4 intent includes category usage counts and broader budget behavior. Those are not part of this first CRUD slice and must remain visibly deferred rather than simulated.

## Features That Should Wait

1. **Budget setup and category budgets** — wait for a separate budget domain/application workflow and explicit persistence/API contract; it depends on category and period semantics.
2. **Fixed-commitment payment lifecycle** — basic CRUD exists, but payment status and due behavior need domain decisions beyond the current entity.
3. **Settings completion** — the page spans several preference areas and should follow the feature-specific APIs, not become a catch-all.
4. **Expanded reports and recommendations** — monthly summaries exist; longer-period trends, exports, and suggested category amounts depend on defined data and analytics.
5. **Additional dashboard aggregation** — complete its source feature slices first, then add or refine summary widgets.

Transactions, Accounts, Goals, and monthly Reports already have substantial backend/frontend paths. They can continue independently where needed, but avoid duplicating their existing services while completing Category Management.
