---
ID: AI-20261222-017-budget-plan-budget-radar-implementation-decision
AI: Copilot
Session: 6dcd7d2a-3684-41b4-8d65-cddf5c8a8183
Date: 2026-12-22
Branch: main
Commit: None (uncommitted)
Author: Copilot
---

# Task

BudgetPlan × BudgetRadar Implementation Decision

## Objective

Record the final implementation boundary to review before integrating BudgetPlan into BudgetRadar. Keep unconfirmed items Pending and make no production-code changes.

## Summary

No source code modified.

Created an implementation-boundary document based on report 016 and the current BudgetRadar/BudgetPlan service and repository code. It compares service boundaries, read-model choices, repository usage, risks, and a minimal proposal. The proposal is not an approved product or implementation decision.

## Git Summary

- Files Changed: 3
- Files Added: 1
- Files Deleted: 0
- Insertions: Not available
- Deletions: Not available

Counts describe only this task's attributed documentation paths. The worktree already contains extensive uncommitted changes, and the new report has no Git diff baseline for line counts.

## Files Added

- `docs/AI_HISTORY/REPORTS/AI-20261222-017-budget-plan-budget-radar-implementation-decision.md` — implementation boundary, options, risks, and decision checklist.

## Files Modified

- `docs/AI_HISTORY/INDEX.md` — indexed this report.
- `docs/AI_HISTORY/AI_SESSION.md` — updated the current phase and pending items.

## Files Deleted

None.

## DTO Changes

None. Read-model/DTO fields are discussed as pending options only.

## API Changes

None.

## Repository Changes

None. No repository was modified.

## Service Changes

None. No service was modified.

## Controller Changes

None.

## UI Changes

None.

## Database Changes

None. No migration or database file was modified.

## Tests

Not run (reason: documentation-only decision record; no production code was changed).

- `git diff --check` — passed.
- Staged files — 0.
- Production-code changes — 0.
- Migration changes — 0.

Trace: Skipped (no program files changed).

## Risks

- The repository already contains extensive uncommitted BudgetRadar, Dashboard, Frontend, and BudgetPlan work. This task only changed the report, Index, and AI_SESSION.
- All integration choices remain Pending; the recommendation below must not be interpreted as approval to implement.
- No files were staged or committed.

## Next Suggested Step

Obtain product approval for integration role, period and selection semantics, calculation scope, and API contract before beginning a production-code task.

# BudgetPlan × BudgetRadar Implementation Decision

All integration choices in this document remain **Pending**. The design recommendation is not an approval.

## 1. Integration Goal

**Decision Status: Pending**

| Option | Role | Status |
|---|---|---|
| **A. Replace current BudgetRadar budget source** | Replace current recorded-income/expense calculations with BudgetPlan as the budget source. | **Pending; not approved.** Would risk changing existing BudgetRadar meanings and must not replace Transaction as the source of actual activity without a separate product decision. |
| **B. Optional planning layer** | Add a configured BudgetPlan limit alongside existing actual/legacy BudgetRadar values. | **Pending.** This is the recommendation in report 014, not an accepted decision. |
| **C. Separate planning read** | Keep BudgetPlan reads separate from the BudgetRadar contract. | **Pending.** The consumer could compose separate responses if required. |

No integration goal is selected. If option B is approved later, the plan must remain distinct from recorded actuals, income, and legacy Radar calculations.

## 2. Service Responsibility

**Decision Status: Pending**

### Option 1 — BudgetRadarService directly queries `IBudgetPlanRepository`

**Advantages**

- Smallest code path if BudgetRadar is the only consumer.
- Follows its current orchestration pattern: `BudgetRadarService` already coordinates transaction, expense, FixedCommitment, and settings dependencies.
- Can reuse `GetActiveAsync(userId, asOfDate)` without a new repository method if containing-date matching is approved.

**Risks**

- Couples the BudgetRadar read orchestrator directly to the BudgetPlan persistence contract and Domain entity.
- Mixes plan selection/multiplicity policy into a service already responsible for period resolution and several read sources.
- `GetActiveAsync` returns all plans containing one date; it does not select a plan matching the full Payday period or resolve multiple matches.
- Current `IBudgetPlanService` is a CRUD command service and should not be repurposed as an unreviewed planning read service.

### Option 2 — New Application `IBudgetPlanQueryService`

**Advantages**

- Encapsulates BudgetPlan-specific read orchestration, owner/date filtering, and future mapping behind an Application query contract.
- Lets `BudgetRadarService` depend on a focused query abstraction instead of `IBudgetPlanRepository`.
- Can return a read projection rather than expose the Domain entity to BudgetRadar assembly.
- Leaves the existing BudgetPlan CRUD service focused on commands.

**Risks**

- Adds an interface, implementation, registration, and mapping layer for a single consumer.
- Does not resolve period matching, active-plan multiplicity, remaining calculation, or the API decision by itself.
- Could become unnecessary abstraction if the approved contract is a separate endpoint or if no integration is chosen.

### Option 3 — Do not integrate

**Advantages**

- Preserves current BudgetRadar service, response, and Dashboard behavior while decisions remain Pending.
- Avoids choosing a plan-selection or arithmetic rule implicitly.

**Risks**

- No plan cap appears in the BudgetRadar view until a separate read/API is designed.

### Recommendation (not approved)

If integration is approved as a combined BudgetRadar read, prefer a focused `IBudgetPlanQueryService` and keep `BudgetRadarService` dependent only on that Application query contract. The query service may use the existing `IBudgetPlanRepository`; it should return all candidate matches until a product-approved selection rule exists, and must not calculate a remainder until the spend formula is approved.

If the product chooses no integration or a separate planning endpoint, do not add this query service to the BudgetRadar flow.

**Decision Status: Pending.**

## 3. ReadModel Changes

**Decision Status: Pending**

Current `BudgetRadarReadModel` contains `BudgetSnapshot`, active FixedCommitment detail models, and an uncategorized count. It has no BudgetPlan values.

| Candidate field | Analysis |
|---|---|
| `BudgetPlanAmount` | Could mean the configured limit, but the name may be confused with actual amount. If integration is approved, use a clearly named plan-limit projection. Whether it belongs in this ReadModel is Pending. |
| `BudgetPlanRemaining` | Depends on unresolved actual-expense inclusion, period matching, fixed-commitment treatment, and negative/clamped semantics. Do not add or calculate it before those rules are approved. |
| `BudgetPlanStatus` | Potentially useful to identify the plan's lifecycle, but only if an Active plan selection contract and response need are approved. |
| `BudgetPlanPeriod` | Needed to make the selected plan's stored dates explicit, especially while Payday-period alignment is undecided. Whether the Radar read should carry it is Pending. |

**Possible shape if an additive Radar integration is accepted:** add one optional nested BudgetPlan read section rather than unrelated flat fields. It could later contain plan identity, status, stored start/end dates, and configured limit. A plan-remaining value should remain absent until its formula is decided.

**If separate API is accepted:** no BudgetPlan fields need to be added to `BudgetRadarReadModel`.

No ReadModel member is approved by this document.

## 4. Calculation Boundary

The following are explicitly **Pending** and must not be decided by implementation convenience:

- Whether BudgetPlan constrains or blocks Transaction spending. Current planning documentation treats it as a soft planning concept; no Transaction write authorization is approved.
- Whether `RemainingBudget` is calculated, and how. Do not change the meaning of existing `RemainingLivingBudget`, `TodayRemaining`, `TotalLivingBudget`, or `DailySafeLimit`.
- Whether or how FixedCommitment is deducted from a BudgetPlan comparison. Avoid double-counting a paid commitment and its actual Transaction.
- Active BudgetPlan selection, including exact-period matching versus containing-date matching.
- Multiple Active plan handling, including whether overlap is allowed, enforced at activation, or surfaced as an explicit ambiguity/conflict.

Related Pending rules include eligible Transaction categories, uncategorized and Goal Purchase treatment, transfers/refunds/soft deletion, no-plan versus zero-limit representation, Payday period mapping, currency, precision, and rounding.

## 5. Repository Usage

**Decision Status: Pending**

The existing `IBudgetPlanRepository.GetActiveAsync(userId, asOfDate)` can retrieve all same-user Active plans whose inclusive date range contains the supplied date. Its collection result preserves possible multiplicity. It does not match plans to the whole BudgetRadar Payday period.

The existing `FindByPeriodAsync(userId, startDate, endDate)` returns all same-user plans whose periods overlap the range, regardless of status. `ExistsOverlapAsync` checks for another same-user Active plan overlapping an inclusive range, but is currently only a helper and does not enforce a rule.

No new repository query is justified by this review. Whether to use `GetActiveAsync`, combine/reuse another query, or add a query only after the period decision is Pending. Do not modify the Repository in this decision task.

## 6. Minimal Implementation Proposal

**Proposal only — Decision Status: Pending.**

If a combined BudgetRadar read is approved:

1. Add an Application `IBudgetPlanQueryService` with an owner/date query that uses the existing `IBudgetPlanRepository.GetActiveAsync`.
2. Keep period matching and multiple-match behavior explicit in that query contract; do not silently return the first match.
3. Make `BudgetRadarService` depend on the query service, not directly on `IBudgetPlanRepository`.
4. Pass an optional, distinct BudgetPlan projection into the assembler only after selection and period semantics are approved.
5. Add an optional nested plan section to the Radar ReadModel/DTO only if the additive API direction is approved.
6. Leave plan-remaining calculations out until transaction attribution and arithmetic are approved.
7. Preserve existing Radar values and Controller behavior; add explicit no-plan/multiple-match response behavior only after that contract is decided.

If a separate planning read is selected, keep BudgetPlan query orchestration outside `BudgetRadarService`; no Radar ReadModel change is needed.

## 7. Risks

1. **Dashboard regression:** altering existing Radar fields or response assumptions could change current Dashboard calculations or presentation.
2. **Existing API compatibility:** adding fields may be additive structurally but can still alter response semantics; a separate endpoint has coordination costs.
3. **Multiple Active ambiguity:** `GetActiveAsync` intentionally returns a collection, and the overlap helper is not wired to activation/CRUD.
4. **Date period mismatch:** BudgetRadar resolves a Payday cycle; BudgetPlan stores explicit dates, and canonical period/matching remain Pending.
5. **Calculation semantic change:** configured cap, recorded expenses, fixed commitments, and legacy remaining values are different concepts.
6. **No Active-plan access path:** BudgetPlan API CRUD creates Draft plans and exposes no activation operation.
7. **Abstraction cost:** a query service adds a layer, while direct repository injection creates persistence coupling; the right choice depends on the still-pending API boundary.

## 8. Implementation Checklist

| Item | Status |
|---|---|
| Product decision | Pending |
| Application boundary | Pending |
| Repository change | Pending |
| ReadModel change | Pending |
| API contract | Pending |
| Tests | Blocked |

Tests are Blocked because no implementation contract is approved yet; test scope must follow the eventual service boundary, ReadModel shape, API behavior, and selection/calculation rules.
