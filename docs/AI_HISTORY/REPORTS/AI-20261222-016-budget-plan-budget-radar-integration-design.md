---
ID: AI-20261222-016-budget-plan-budget-radar-integration-design
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan × BudgetRadar Integration Design

## Objective

Document the current BudgetRadar and BudgetPlan boundaries and a minimal possible integration design. Preserve all undecided product rules as Pending and make no production-code changes.

## Summary

No source code modified.

Created an integration design based on reports 014–015 and the current BudgetRadar/BudgetPlan implementation. The design describes existing data flow, candidate integration points, calculation questions, implementation risks, and a readiness checklist without treating recommendations as approved decisions.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

Counts describe only this task's attributed documentation paths. The worktree already contains extensive uncommitted changes, and the new report has no Git diff baseline for line counts.

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261222-016-budget-plan-budget-radar-integration-design.md` — current architecture, candidate data flow, open calculation/API rules, risks, and checklist.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updated the current phase and pending items.

## Files Deleted

None.

## DTO Changes

None. DTO extension options are design-only and Pending.

## API Changes

None. No route or response contract was changed.

## Repository Changes

None.

## Service Changes

None.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No migration or database file was modified.

## Tests

Not run (reason: documentation-only design; no production code was changed).

- `git diff --check` — passed.
- Staged files — 0.
- Migration changes — 0.
- Production-code changes — 0.

Trace: Skipped (no program files changed).

## Risks

- The worktree contains pre-existing uncommitted BudgetRadar, Dashboard, Frontend, and BudgetPlan changes. This task changed documentation only.
- Period matching, active-plan selection, spend attribution, remaining calculation, and API direction are still Pending; implementing an integration before those decisions could change user-visible meaning.
- No files were staged or committed.

## Next Suggested Step

Obtain explicit product approval for the Pending choices in sections 2 and 4, then review the implementation checklist before opening a code-change task.

# BudgetPlan × BudgetRadar Integration Design

## 1. Current Architecture

### BudgetRadar

The current request path is:

```text
GET /api/budget/radar?currentDate=yyyy-MM-dd
  → BudgetRadarController (authenticated, requires currentDate)
  → IBudgetRadarService / BudgetRadarService
  → BudgetRadarAssembler
  → BudgetRadarReadModel
  → BudgetRadarReadDto
```

`BudgetRadarService` reads the user's `SystemSetting.Payday`, resolves the inclusive payday-cycle dates and payroll-period month, then queries:

- `Transaction` repository for recorded income within the resolved period.
- `IBudgetRadarQueryRepository` for period expense summary and Goal Purchase aggregate.
- `FixedCommitment` repository for commitments active in the payroll-period month.

`BudgetRadarAssembler` turns those query results into fixed-commitment details and a `BudgetSnapshot`, then projects the snapshot into legacy and read DTOs. `BudgetRadarReadModel` currently contains only the snapshot, active commitment details, and uncategorized-expense count. `BudgetRadarController` returns the read DTO and maps a missing setting to 404; it does not select or load a BudgetPlan.

The existing calculation boundary is `BudgetSnapshot`, not BudgetPlan:

```text
TotalLivingBudget     = PeriodIncome - FixedCommitmentTotal
RemainingLivingBudget = TotalLivingBudget - PeriodLivingExpense
DailySafeLimit        = round(RemainingLivingBudget / inclusive RemainingDays, 2, AwayFromZero)
TodayRemaining        = DailySafeLimit - TodayLivingExpense
```

Goal Purchase aggregates are carried separately; the current `RemainingLivingBudget` calculation does not subtract that separate aggregate.

### BudgetPlan

`BudgetPlan` is a user-owned entity with explicit inclusive `StartDate` and `EndDate`, `BudgetLimit`, `Status`, and timestamps. Its creation default is Draft. Domain transitions exist, but `IBudgetPlanService` exposes CRUD only; current Application/API operations do not activate or close a plan.

The repository is owner-scoped. It provides:

- `GetActiveAsync(userId, asOfDate)`: all Active plans containing the date, inclusively.
- `ExistsOverlapAsync(...)`: checks same-user Active range overlap and can exclude a plan ID; it is a helper, not an enforced rule.
- `FindByPeriodAsync(...)`: all same-user plans overlapping the requested range, independent of status.

BudgetRadar currently has no BudgetPlan repository dependency, and BudgetPlan is not an input to its assembler, read model, or DTO.

## 2. Integration Boundary

**Decision Status: Pending**

No integration option has been approved in reports 014–015.

| Option | Current decision status | Boundary |
|---|---|---|
| **A. BudgetPlan replaces the current BudgetRadar budget source** | Pending; not selected | Would risk replacing recorded-income/expense calculations with a configured plan. Transaction must remain the source of actual activity unless a separate product decision changes that boundary. |
| **B. BudgetPlan is an additional optional planning layer** | Pending; recommended in report 014 but not approved | Would expose a configured plan limit separately from recorded actuals and preserve existing BudgetRadar field meanings. |
| **C. Keep BudgetPlan read separate from BudgetRadar** | Pending | Would retain separate read/API ownership and require the consumer to coordinate both reads if it needs a combined view. |

This design does not select A, B, or C. If B is later approved, BudgetPlan may supply plan configuration only; it must not become the actual Transaction ledger or an income/forecast source.

## 3. Data Flow

### Existing flow

```text
BudgetRadarController
  ↓ currentDate + authenticated UserId
BudgetRadarService
  ↓
Transaction / BudgetRadar query / FixedCommitment repositories
  ↓ recorded period data
BudgetRadarAssembler
  ↓
BudgetRadarReadModel
  ↓
BudgetRadarReadDto
```

### Candidate flow if an additive integration is approved

```text
BudgetRadarController (existing route; no change approved)
  ↓
BudgetRadarService
  ├─ existing Transaction / expense / Goal Purchase / FixedCommitment reads
  └─ [proposed] IBudgetPlanRepository.GetActiveAsync(userId, currentDate)
       ↓ zero, one, or multiple owner-scoped BudgetPlan records
  ↓ period and multiplicity policy must be resolved before selection
BudgetRadarAssembler
  ↓ [proposed] receive separate optional plan read data
BudgetRadarReadModel
  ↓ [proposed] optional, distinct BudgetPlan read section
BudgetRadarReadDto
```

The diagram is a candidate only; the period-matching rule and handling of zero/multiple records remain Pending.

### Candidate change points

- **Application service:** either extend `BudgetRadarService` with an `IBudgetPlanRepository` query, or use a separate planning query service if API ownership is kept separate. This choice is Pending.
- **Repository:** the existing `GetActiveAsync(userId, currentDate)` can retrieve all plans containing a date, but it does not match the entire BudgetRadar payday period. `FindByPeriodAsync` returns all period-overlapping plans without status filtering. Which query and match semantics apply is Pending.
- **Assembler / ReadModel:** a future additive option could carry a distinct optional plan detail; do not fold the plan limit into `BudgetSnapshot` or repurpose legacy fields. Whether to add a read-model field is Pending.
- **DTO / API:** either an additive optional plan section or a separate read endpoint. Direction and response behavior are Pending.

### Prohibited changes in this design

- Do not modify the `Transaction` Domain or replace Transaction as the actual-spend source.
- Do not modify Dashboard UI or infer its behavior from a proposed DTO.
- Do not change the existing meaning or calculation of `RemainingLivingBudget`, `TodayRemaining`, `TotalLivingBudget`, or `DailySafeLimit`.
- Do not enforce overlap through current CRUD as a side effect of adding a read integration.

## 4. Calculation Rules

All integration calculation rules below are **Pending**; this design does not choose them:

- **Active BudgetPlan selection:** match by exact Radar period, by containing `currentDate`, or another approved rule.
- **Multiple Active plans:** return an explicit ambiguity/conflict, expose a designed ambiguity state, or enforce non-overlap before activation. Do not select an arbitrary first/newest plan or sum limits without a decision.
- **RemainingBudget:** decide whether and how to compute `BudgetLimit - eligible actual expenses`, whether negative values remain visible, and the display/name of the result.
- **Transaction treatment:** decide which expense types/buckets count, including Living, uncategorized, Goal Purchase, transfer/refund, and soft-deleted records.
- **FixedCommitment treatment:** decide whether declared obligations are displayed separately or included in a calculation. Avoid subtracting a paid commitment again if its actual payment is already part of eligible expenses.
- **Payday period mapping:** decide whether the BudgetPlan period must exactly match the Payday-cycle `PeriodStartDate`/`PeriodEndDate`, merely contain `currentDate`, or use another mapping.
- **No-plan and zero limit:** preserve an unconfigured plan as distinct from an explicitly configured zero cap.
- **Money semantics:** settle currency, precision, and rounding before comparing plan limits with transaction totals.

## 5. Proposed Minimal Implementation

**Decision Status: Pending.** The following is an implementation shape for later review, not authorization to modify code.

### Application

- If integration is approved as one combined BudgetRadar read, the smallest path may extend `BudgetRadarService` with an `IBudgetPlanRepository` dependency and pass a resolved optional plan read value to the assembler.
- If BudgetPlan should own an independent plan-vs-actual read contract, consider a focused query service instead of expanding `BudgetRadarService`.
- Choose between these only after the API direction and period policy are decided.

### Repository

- `GetActiveAsync(userId, currentDate)` already returns all Active plans whose inclusive range contains the date and preserves ambiguity as a collection.
- It does not answer whether a plan matches the full Payday-cycle window. `FindByPeriodAsync` returns all overlapping plan periods regardless of status, so selection would still need explicit status and matching rules.
- `ExistsOverlapAsync` can support a future activation policy; it currently does not enforce overlap and should not be called by read integration as a hidden write rule.

### ReadModel

- A possible additive design is an optional nested plan projection containing only approved plan identity/period/limit/status details.
- A plan-remaining value should not be added until spend attribution and arithmetic semantics are approved.
- Whether a new read-model member is needed remains Pending if a separate endpoint is chosen.

### DTO / Controller

- Possible direction A: add a nullable, distinctly named plan section to `BudgetRadarReadDto` while preserving all current fields.
- Possible direction B: keep the current Radar DTO and expose a separate planning read endpoint.
- If multiple plans match, define the response/error contract explicitly before Controller changes. The existing controller currently handles missing `currentDate` as 400 and missing settings as 404; it has no multiple-plan conflict mapping.

## 6. Risks

1. **Multiple Active plan ambiguity:** the repository returns a collection and overlap checks are not enforced by current CRUD or activation.
2. **Existing Dashboard regression:** changing legacy values or payload assumptions could alter existing BudgetRadar displays; keep current DTO field meanings stable.
3. **Period mismatch:** BudgetRadar calculates a Payday cycle while BudgetPlan stores explicit dates and its canonical period remains Pending.
4. **Backward compatibility:** changing the existing DTO shape or semantics may affect current consumers; additive vs separate API is undecided.
5. **Incorrect remainder:** expense attribution, Goal Purchase, uncategorized expenses, and refunds are not finalized.
6. **FixedCommitment double counting:** monthly declarations and paid Transaction records are distinct concepts; subtracting both can count the same obligation twice.
7. **No Active plan path:** current create CRUD defaults to Draft and no Application/API operation invokes `Activate()`.
8. **False zero:** missing plan must not be presented as a zero cap.
9. **Money comparison:** currency, precision, and rounding policy remain unresolved.

## 7. Implementation Checklist

| Item | Status | Evidence / gate |
|---|---|---|
| Current BudgetRadar data sources and layer boundaries documented | Ready | Verified from service, assembler, read model, DTO, and controller. |
| Current BudgetPlan owner scope and query capabilities documented | Ready | Repository methods take UserId and the active-date query returns a collection. |
| BudgetPlan boundary relative to BudgetRadar selected | Pending | Reports 014–015 record source integration direction as undecided. |
| Canonical BudgetPlan period and Radar matching rule | Pending | Payday Cycle recommendation is not accepted; explicit plan dates may differ from Radar dates. |
| Active-plan multiplicity and overlap policy | Pending | No activation enforcement or selected Dashboard ambiguity contract. |
| Actual-spend inclusion and remaining calculation | Pending | Transaction categories, fixed-commitment treatment, and signed/clamped remainder are not approved. |
| API direction and no-plan/multiple-plan response contract | Pending | Additive DTO vs separate endpoint remains undecided. |
| Application integration implementation | Blocked | Depends on the period, multiplicity, and API decisions above. |
| ReadModel / DTO / Controller code changes | Blocked | Depends on the API and calculation decisions above. |
| Dashboard UI changes | Blocked | Explicitly out of scope until API contract and product behavior are accepted. |
| Production code and migration changes in this design task | Ready | None; this task creates documentation only. |
