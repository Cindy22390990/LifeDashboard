---
ID: AI-20261218-008-budget-plan-implementation-readiness-checklist
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-21
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan Implementation Readiness Checklist

## Objective

Verify the proposed BudgetPlan decisions and implementation checklist against reports 005–007 and the current Domain, Application, Infrastructure, and Budget Radar patterns. Documentation only.

## Summary

No source code modified.

Created an implementation-readiness checklist grounded in the existing project structure. The checklist distinguishes existing architecture facts from proposed product rules; no pending recommendation is represented as approved.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261218-008-budget-plan-implementation-readiness-checklist.md` — current decision status, implementation gates, and recommended sequence.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexes this report using the task date.
- `docs/AI_HISTORY/AI_SESSION.md` — records this readiness checklist and pending decisions.

## Files Deleted

None.

## DTO Changes

None.

## API Changes

None. API requirements are documented only.

## Repository Changes

None. Repository responsibilities are documented only.

## Service Changes

None. Application service responsibilities are documented only.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No entity, DbSet, schema change, or migration was created.

## Tests

Not run (reason: documentation-only readiness checklist; build/test was not requested).

Trace: Skipped (no program files changed).

## Risks

Reports 005–007 contain recommendations but no accepted BudgetPlan decisions. The current worktree has pre-existing uncommitted Budget Radar source and test changes; this task did not modify those files. No files were staged or committed.

## Next Suggested Step

Obtain explicit acceptance for the five blocking decisions in Section 8, then implement the BudgetPlan Entity and mapping as a separately reviewed change.

# BudgetPlan Implementation Readiness Checklist

## 1. Current Decision Status

### Approved

- **No BudgetPlan product rule is recorded as Accepted in report 007.** The current repository architecture described below is verified context, not a product approval.
- Existing Budget Radar behavior is a current implementation fact: it calculates the current Payday Cycle from `SystemSetting.Payday`, queries actual transaction data, and separately reads active FixedCommitments and Goal Purchase aggregates.
- `Money.cs` currently contains only a `Class1` placeholder. It is not a reusable monetary Value Object.
- EF entity mapping is currently configured inline in `LifeDashboardDbContext.OnModelCreating`; no shared Entity/Auditable base class or production `IEntityTypeConfiguration<T>` pattern was found in the reviewed Domain/Infrastructure paths.

### Pending

| Decision | Report 007 recommendation | Status |
|---|---|---|
| Canonical BudgetPeriod | Payday Cycle for compatibility with current Radar; persist resolved boundaries. | **Pending** |
| Status set/transitions | Draft → Active → Completed; cancellation from Draft, and Active only before StartDate. | **Pending** |
| Multiple drafts | Allow multiple same-user drafts, including overlapping periods. | **Pending** |
| Active periods | Allow multiple Active plans only when their inclusive dates do not overlap. | **Pending** |
| Money representation | `decimal` with provisional `(18,2)` persistence precision; no new Money Value Object for MVP. | **Pending** |
| Currency and rounding | Explicit currency assumption and rounding policy are still required; no implicit conversion. | **Pending** |
| Exact-period uniqueness | A database key/index may prevent duplicate exact periods, but the approved behavior and status scope are undecided. | **Pending** |
| Zero budget cap | Decide whether zero is a valid explicit cap and how it differs from no configured plan. | **Pending** |

These are recommendations, not frozen or accepted product decisions.

### Not In Scope for MVP

- `BudgetAllocation`
- `PlannedExpense`
- `GoalReservation`
- Forecast Income
- Predictive disposable balance or AI-derived safe-to-spend

## 2. Domain Implementation Checklist

### BudgetPlan Aggregate Root

- [ ] **Entity ownership:** BudgetPlan is proposed as the Aggregate Root for one user's explicit period cap; product approval is pending.
- [ ] **User relationship:** require immutable `UserId`; obtain it from authenticated identity in the Application layer, not from an untrusted request body.
- [ ] **Period ownership:** persist concrete `StartDate` and `EndDate` on the plan. A later Payday setting change must not silently rewrite an existing plan.
- [ ] **Status lifecycle:** approve the four-state set and permitted transitions before adding a `BudgetPlanStatus` enum or status-changing methods.
- [ ] **Validation rules:** Domain must reject default dates, `StartDate > EndDate`, negative amounts, undefined status values, and invalid state transitions. Zero amount policy remains pending.
- [ ] **Aggregate contents:** do not add Transaction, Goal, or FixedCommitment navigation collections. Those records retain their own lifecycle/source of truth and are queried by the read path.
- [ ] **Audit convention:** decide property naming (`CreatedAt`/`UpdatedAt` versus `CreatedAtUtc`/`UpdatedAtUtc`) because existing entities are inconsistent and there is no shared auditable base.

### BudgetPeriod

- [ ] **StartDate:** required, valid, inclusive, and not default.
- [ ] **EndDate:** required, valid, inclusive, and not default.
- [ ] **Range validation:** reject `StartDate > EndDate`.
- [ ] **Payday Cycle compatibility:** current BudgetRadar uses this period basis, but its selection for BudgetPlan remains pending. If accepted, resolve boundaries on plan creation and persist them.
- [ ] **Calendar Month fallback:** not decided. If the product rejects Payday Cycle, decide whether Calendar Month becomes the sole canonical period; do not silently support both editable plan types.
- [ ] **FixedCommitment mapping:** the existing repository selects commitments by payroll-period month, not by exact date occurrence. Do not imply that this behavior automatically maps to a BudgetPlan period.

### Money / Amount

- [ ] **Representation:** report 007 recommends `decimal`; approval remains pending. The current `Money.cs` is a placeholder, not a functional Value Object.
- [ ] **Precision:** `(18,2)` follows existing amount mappings, but it is not approved until currency and precision semantics are confirmed.
- [ ] **Currency:** decide whether MVP assumes one application-wide currency. Current reviewed amount fields do not establish an explicit currency code or conversion policy.
- [ ] **Rounding:** decide whether persisted values must already have at most two fractional digits or whether normalization/rounding is allowed; define the midpoint rule if rounding occurs.
- [ ] **Zero semantics:** distinguish an explicit zero cap from no plan configured.

## 3. Persistence Checklist

### Entity and EF Mapping

- [ ] Add `DbSet<BudgetPlan>` to `LifeDashboardDbContext` only when implementing the Entity.
- [ ] Add Fluent mapping in `LifeDashboardDbContext.OnModelCreating`, consistent with the existing inline configuration pattern; do not assume configuration classes or assembly scanning exist.
- [ ] Map primary key `Id`.
- [ ] Configure required `UserId`, `StartDate`, `EndDate`, `TotalBudgetAmount`, `Status`, and audit timestamps.
- [ ] Configure amount precision only after the money decision is accepted.
- [ ] Configure `UserId` foreign key to `Users.Id`. Current Category, Goal, and FixedCommitment relationships use explicit user FKs with `DeleteBehavior.Restrict`; confirm the same behavior for BudgetPlan.
- [ ] Add an index for the approved user/period lookup and active-plan query; avoid adding redundant indexes before query shape is settled.
- [ ] Do not add EF relationships/collections from BudgetPlan to Transaction, Goal, or FixedCommitment.

### Index and Overlap Semantics

`(UserId, StartDate, EndDate)` as a unique index can prevent only rows with the **exact same** user and exact same start/end dates. It cannot prevent date-range overlap such as `[2026-05-01, 2026-05-31]` and `[2026-05-15, 2026-06-14]`.

- [ ] Decide whether exact duplicate periods are forbidden and whether the rule applies to all statuses or only Active.
- [ ] Decide whether overlapping Active periods are forbidden.
- [ ] If overlap is forbidden, define an atomic/concurrency-safe Application and persistence strategy. A simple unique index is insufficient.
- [ ] Define how the read path behaves if legacy or concurrent data contains overlapping Active plans; do not select an arbitrary first result.

### Migration

- [ ] Use a new additive migration for `BudgetPlans`; do not rewrite the existing InitialCreate migration.
- [ ] Follow current EF migration style: reversible `Up`/`Down`, generated designer, and updated model snapshot.
- [ ] Review FK delete behavior, nullability, precision, indexes, and provider-generated SQL before applying.
- [ ] Rollback should drop only the new BudgetPlans table/constraints. Data loss from dropping populated plans must be explicitly understood; do not apply `Down` in production as a routine rollback after user data exists.
- [ ] No migration has been created or applied for this checklist.

## 4. Repository Checklist

### Application

Proposed interface: `IBudgetPlanRepository` under `LifeDashboard.Application.Repositories.Interfaces`.

- [ ] `Create` / `AddAsync`: add a new plan to the unit of work.
- [ ] `Update`: likely load a tracked, owner-scoped entity, invoke domain behavior, then save; a separate `UpdateAsync` may not be needed.
- [ ] `GetById`: require both plan ID and UserId to prevent cross-user access.
- [ ] `GetActiveByUser`: define whether this means active plan containing a date or all active plans; use a date argument if selecting the current plan.
- [ ] `GetByPeriod`: retrieve a same-user plan by exact resolved boundaries; define whether cancelled/completed plans are included.
- [ ] Define cancellation-token and SaveChanges/UnitOfWork conventions. Existing repository implementations vary; GoalRepository uses cancellation tokens, while FixedCommitmentRepository does not.

### Infrastructure

- [ ] Implement `BudgetPlanRepository` under `LifeDashboard.Infrastructure.Repositories` using `LifeDashboardDbContext`.
- [ ] Keep persistence queries owner-scoped and date/status predicates explicit.
- [ ] Keep transaction aggregation out of this write repository; actual-spend query responsibility stays with the existing read/query path.
- [ ] Translate unique/concurrency conflicts into explicit application outcomes; do not mask them as a successful create/update.

## 5. Application Service Checklist

Proposed command flow:

```text
Controller
    ↓
BudgetPlanService
    ↓
IBudgetPlanRepository
    ↓
BudgetPlan domain behavior
```

- [ ] **Validation location:** intrinsic rules (valid date range, non-negative amount, valid transitions) belong in Domain methods/value objects. Request shape validation may occur at the API boundary.
- [ ] **Ownership checking:** service derives owner from authenticated context and passes it into repository queries; never trusts client-supplied UserId.
- [ ] **Period conflict checking:** service checks same-user Draft/Active periods according to approved rules. Active overlap must be enforced atomically enough to handle concurrent activation.
- [ ] **Status transition handling:** service calls explicit domain methods for Activate/Complete/Cancel; do not assign arbitrary status values from DTOs.
- [ ] **Not a calculation service:** BudgetPlanService does not calculate transaction totals, remaining budget, or spending analysis.
- [ ] **Persistence boundary:** save the plan state consistently; do not mutate Transaction, Goal, FixedCommitment, Category, or SystemSetting as a side effect.

## 6. API Contract Readiness

Possible API surface (requirements only; route/versioning is not approved):

| Operation | Purpose | Important rule |
|---|---|---|
| `GET current plan` | Return the unique Active plan containing the requested/current date, or an explicit not-configured result. | Do not treat absence as amount zero; overlapping active matches are a conflict/data-integrity issue. |
| `POST create plan` | Create a plan for the authenticated user. | Owner comes from authentication. Request includes dates and cap; status policy is decided by the service, not blindly accepted from the client. |
| `PUT update plan` | Update allowed fields on an owner-scoped plan. | Respect lifecycle editability; proposed Active plan updates preserve period, while period changes require replacement, pending approval. |

Response requirements:

- `period`: start and end dates.
- `limitAmount`: explicit configured cap, with currency/precision policy settled.
- `status`: current approved lifecycle state.
- Include plan identity as needed for subsequent owner-scoped update/transition operations.
- Distinguish no configured plan from an explicit zero cap.

Exclude `BudgetAllocation`, `PlannedExpense`, and `GoalReservation` fields because they are not MVP scope. Do not change the existing BudgetRadar contract as a side effect of defining these endpoints.

## 7. BudgetRadar Integration Readiness

Current Budget Radar manages a read of:

- Transaction data, including recorded income and eligible actual expenses.
- Active FixedCommitment declarations for the payroll-period month.
- Goal Purchase transaction aggregates.
- `SystemSetting.Payday` for period calculation.

The current service coordinates repositories/settings, the assembler creates `BudgetSnapshot` and `BudgetRadarReadModel`, and `BudgetRadarReadDto` exposes current recorded and legacy calculated fields.

Future composition:

```text
BudgetPlan
     +
Existing Transaction Data
     ↓
BudgetRadar Read Model
     ↓
UI
```

- [ ] BudgetPlan is additional planned data; it does not replace BudgetRadar or the Transaction ledger.
- [ ] Keep configured plan limit separate from actual spend and derived variance.
- [ ] Preserve current `BudgetSnapshot` and `BudgetRadarReadDto` field meanings.
- [ ] Define transaction inclusion rules before computing plan-vs-actual, especially Living, uncategorized, Goal Purchase, transfer, and commitment-payment treatment.
- [ ] Represent no plan as unconfigured, not as a fabricated zero amount.
- [ ] Do not include planned expenses, Goal reservations, or forecast income in this MVP read model.

## 8. Blocking Decisions Before Coding

These decisions block implementation because they affect persisted schema, validation, or read identity:

1. **Budget Period:** Payday Cycle or Calendar Month as the single canonical MVP period; inclusive boundaries and behavior after Payday changes.
2. **Money precision:** accepted scale/precision, currency assumption, rounding policy, and whether zero is valid.
3. **Status lifecycle:** whether all four states persist; permitted transitions, completion timing, cancellation window, and editing after activation.
4. **Overlapping rules:** whether Draft overlaps are allowed, whether Active ranges must be disjoint, and the concurrency-safe enforcement mechanism.
5. **Active plan uniqueness:** whether a user may have multiple non-overlapping Active plans and how `GET current plan` resolves by date; exact-period unique index scope must follow this rule.

All five are currently **Pending** in report 007. Recommendations in that report do not constitute user acceptance.

## 9. Implementation Order

1. **Phase 1 — BudgetPlan Entity only:** implement approved fields and domain invariants; no Transaction/Goal/FixedCommitment collections.
2. **Phase 2 — Persistence + Repository:** configure DbSet/Fluent mapping, add the approved schema migration, then implement owner-scoped repository operations.
3. **Phase 3 — Application Service:** implement create/update/activation lifecycle and ownership/period conflict policies.
4. **Phase 4 — API:** expose the approved plan read/write contract; return period, limit amount, and status.
5. **Phase 5 — BudgetRadar Read Integration:** combine BudgetPlan with existing actual transaction data while preserving BudgetRadar’s existing behavior and contract semantics.

Do not begin Phase 1 until the blocking decisions are explicitly accepted.

## Architecture Verification Notes

- Domain directories currently contain Entities, Enums, and ValueObjects; no BudgetPlan type or lifecycle enum exists.
- `LifeDashboard.Domain/ValueObjects/Money.cs` currently defines a placeholder `Class1`, so it does not satisfy BudgetPlan money semantics.
- Application contains service classes/interfaces and repository interfaces under separate `Services` and `Repositories/Interfaces` folders.
- Infrastructure contains EF repository implementations and `LifeDashboardDbContext`; model configuration is inline in `OnModelCreating`.
- Existing migrations use `Up` and `Down` methods, paired generated designer files, and `LifeDashboardDbContextModelSnapshot`.
- No separate Entity base/auditable base or production EntityTypeConfiguration pattern was found in the inspected paths.
