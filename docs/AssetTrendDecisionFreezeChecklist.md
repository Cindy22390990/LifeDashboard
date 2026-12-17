# Asset Trend Decision Freeze Checklist

Current Status: **Draft**

Use this checklist to review detailed product and architecture questions before implementation. Candidate options are not approvals. Record approved options, reasons, owners, and dates in `ADR-AssetTrendDecisionApprovalRecord.md`; use `ADR-AssetTrendDecisionDraft.md` for decision context and consequences. Maintain live status in `AssetTrendDecisionFreezeTracking.md`.

## Decision Status Reference

The live status for each decision and its contract-update progress are maintained in `AssetTrendDecisionFreezeTracking.md`. This checklist owns the detailed decision questions, implementation boundaries, and coding-unlock criteria. Formal approved outcomes belong in `ADR-AssetTrendDecisionApprovalRecord.md`; the ADR Draft owns shared context and consequences.

## 1. Feature Naming

The current Reports wireframe uses「淨資產趨勢」. The proposed first implementation is **Asset Trend / Total Assets Trend** and must not imply that liabilities are included.

Confirm the approved names:

- API name: ______________________________
- DTO name: ______________________________
- Frontend display name: ______________________________

## 2. Data Meaning

Choose what the first-version value represents:

### Option A: Net Worth

```text
Assets - Liabilities
```

This option requires liability data and approved liability, currency, and historical valuation rules. Those are not currently available.

### Option B: Total Assets

The total of account balances within the approved asset-account scope. This is not Net Worth.

Current limitations:

- No Liability model or liability calculation rules.
- No approved currency conversion or base-currency rules.
- No valuation history for investment changes not represented by account/transaction data.

Selected option and definition: ______________________________

## 3. Account Eligibility Rule

Current AccountType candidates:

- `Cashflow`
- `Saving`
- `Investment`

Decide:

- Include all three types? ______________________________
- Exclude any account types or specific account conditions? ______________________________
- Include negative balances as signed amounts? ______________________________
- Exclude deleted and system accounts, consistent with the existing Accounts read scope? ______________________________
- How should account eligibility changes over time be handled without status history? ______________________________
- How should a transfer be handled when only one side is in scope? ______________________________

## 4. Historical Reconstruction Rule

### `InitialBalance`

- Effective/start date: ______________________________
- Is `CreatedAtUtc` an approved fallback or boundary? ______________________________
- Are transactions dated before account creation allowed to affect reconstruction? ______________________________
- What happens if a reliable baseline date cannot be established? ______________________________

### Transaction Effects

Confirm the calculation effects:

- Income: `+Amount` to the source account.
- Expense: `-Amount` from the account.
- Transfer: subtract from the source account and add to the destination account; transfers between two included accounts must not change the aggregate.
- Soft-deleted transactions: ______________________________

Also decide:

- Earliest reliable historical date: ______________________________
- How transaction-history completeness is verified: ______________________________
- Must reconstructed current balances reconcile with `CurrentBalance`? How are discrepancies handled? ______________________________

## 5. Period Rule

### Trend Point

Select the meaning of each point:

- [ ] Month-start balance
- [ ] Month-end balance
- [ ] Last transaction day of the month
- [ ] Monthly average
- [ ] Other: ______________________________

### Range

Define the supported ranges and their exact boundaries:

- This month: ______________________________
- Recent six months: ______________________________
- This year: ______________________________
- Other supported range or preset: ______________________________

The Reports wireframe also shows「本週」. Decide whether and how that selection applies to a monthly trend: ______________________________

### Empty Months

Choose the behavior when a month has no transactions:

- [ ] Omit the month.
- [ ] Return zero.
- [ ] Carry forward a previous known balance.
- [ ] Other: ______________________________

Do not use zero to represent an unknown baseline or incomplete history.

## 6. API Decision

Select one:

- [ ] Option A: Extend the Monthly Report API.
- [ ] Option B: Add a separate Asset Trend API.

Record the approved contract:

- Endpoint name/route: ______________________________
- Response DTO name and shape: ______________________________
- Query parameters and period-boundary rules: ______________________________
- Empty result and incomplete-history behavior: ______________________________

## 7. Privacy Rule

When Privacy Mode is enabled, decide whether to mask:

- Trend amount: ______________________________
- Tooltip value: ______________________________
- Chart labels or other values that reveal the amount: ______________________________

Confirm the frontend will use the existing `privacyDisplayStore` behavior and that raw API amounts are not exposed through visible chart details while masking is enabled: ______________________________

## 8. Implementation Gate

Start Repository Prototype Coding only when all of the following are approved:

- [ ] Feature naming.
- [ ] Data meaning.
- [ ] Account eligibility and transfer scope.
- [ ] Historical reconstruction, `InitialBalance`, and reconciliation rules.
- [ ] Period, range, and empty-month rules.
- [ ] API and response contract.
- [ ] Privacy behavior.

Live Gate status: See `AssetTrendDecisionFreezeTracking.md`. Do not change the gate to Ready until all criteria above are approved and the related contracts are updated.

## Recommended First Implementation Boundary

The approved delivery scope and sequence are maintained in `AssetTrendImplementationPlan.md`. The Repository Prototype boundary, including its exclusions, is maintained in `AssetTrendRepositoryPrototypePlan.md`.

## Validation Gate Before Coding

The eight decision requirements are detailed in this checklist. Keep them pending until explicitly approved and reflected in the relevant contracts. The live state is maintained in `AssetTrendDecisionFreezeTracking.md`.

## Phase 1 Coding Task

Repository Prototype phases, allowed work, and completion criteria are maintained in `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md`; its query and validation specification is in `AssetTrendRepositoryPrototypePlan.md`. These documents do not override the Coding Gate.

## Checklist Status

**Draft.** Refer to `AssetTrendDecisionFreezeTracking.md` for current decision and coding-gate status.

**No Code Change**
