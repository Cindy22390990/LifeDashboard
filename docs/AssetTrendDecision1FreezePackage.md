# Decision 1 Overview

## Decision Question

Confirm the feature's data meaning and its approved product-facing and technical names. The meeting must also clarify whether Decision 1 covers naming only or freezes the underlying data meaning as well.

## Candidate Options

### Option A — Net Worth Trend

- Matches the Reports wireframe wording「淨資產趨勢」and the assets-minus-liabilities concept.
- Current data has no liability model or calculation rules; currency and historical valuation rules are unresolved, so the current sources cannot substantiate the claim.

### Option B — Asset Trend / Total Assets Trend

- Describes a total based on eligible account balances without implying liabilities are subtracted; compatible with the current Account and Transaction data candidate.
- Requires reconciling the display name with the wireframe and does not resolve account eligibility, currency, historical completeness, or point semantics.

These are candidate options only; this package does not select or recommend one.

## Current Status

- Decision 1 is **Pending**.
- No Selected Option, approved Reason, Owner, or Date is recorded in the Meeting Record.
- The Approval Record marks Feature Naming as pending; Tracking marks it **Pending / Blocked**, with no owner, approved date, or related-document updates recorded.

# Evidence

## Proposal Summary

The Proposal says current data includes `Account.InitialBalance`, `Account.CurrentBalance`, and dated transactions, but has no liability model, historical balance snapshots, or established history-completeness rule. It describes Net Worth as unsupported by current data and Asset Trend / Total Assets Trend as compatible with the current Account and Transaction data candidate. Neither final product nor technical name is approved.

## Comparison Matrix Summary

The Matrix records Feature Naming as **Pending** with Owner **Pending / unassigned**. It describes the same two candidate directions and their trade-offs. It lists potential impacts to the Read Contract's data meaning and terminology, API/response naming, and Repository Design and Prototype Plan. Endpoint ownership remains a separate Pending decision.

## Read Contract Relation

The proposed Read Contract defines Asset Trend as the total amount of in-scope asset accounts at a point in time and explicitly says it is not Net Worth. It defines Net Worth as assets minus liabilities and states that the current system does not support a complete Net Worth calculation. Its proposed response uses `totalAssets`; the response is not an approved API or DTO contract.

## Dashboard Feature Intent Relation

The Dashboard feature wireframe uses both「總資產 (淨資產)」and「淨資產趨勢」. The Proposal and Matrix identify the trend label as the current wireframe wording and note that it must be reconciled with whichever meaning and name are formally approved.

# Required Meeting Inputs

- Selected Option:
- Reason:
- Owner:
- Date:

These fields are intentionally blank. The Approval Record is the source of truth for formal approval attribution, approved options, owners, dates, and reasons.

# Documents To Update After Approval

Update only after an explicit approval, according to the agreed document responsibilities and the selected option's impacts:

- `AssetTrendDecisionMeetingSheet.md` — record discussion and the outcome to be formalized.
- `ADR-AssetTrendDecisionApprovalRecord.md` — record the approved option, reason, owner, and date.
- `AssetTrendDecisionFreezeTracking.md` — update the decision status, owner, approved date, and related-document update status.
- `AssetTrendDecisionImpactMap.md` — reflect the selected option's impacts.
- `ADR-AssetTrendDecisionDraft.md` — update the decision outcome reference; the ADR says it references the Approval Record rather than duplicating approval values.
- `AssetTrendDecisionFreezeChecklist.md` — update open questions or gate criteria if the outcome resolves or changes them.
- `AssetTrendReadContract.md` — align data meaning and terminology.
- `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md` — align the documented data meaning and scope.
- `AssetTrendApiContractDecision.md` and the eventual API contract — align response/field/route terminology; endpoint ownership remains separate.
- `AssetTrendImplementationPlan.md` and `DashboardV4FeatureIntent.md` — align implementation references and product-facing wording.

The Proposal states that pursuing Net Worth would also require defining liability and valuation contracts before implementation. This package does not make or implement those decisions.

# Freeze Checklist

Before recording Decision 1 as approved:

- [ ] Decision-makers confirm the feature's data meaning and approved product and technical names.
- [ ] The meeting records the Selected Option, Reason, Owner, and Date; no value is inferred from discussion alone.
- [ ] The Approval Record contains the formal approval evidence.
- [ ] The ADR, Tracking, Impact Map, and Checklist are updated consistently according to their documented responsibilities.
- [ ] Affected Read Contract, Repository, API, implementation, and UI documentation is aligned with the approved meaning and naming.
- [ ] If Net Worth is pursued, the liability and valuation data/contracts identified by the Proposal are defined before implementation.
- [ ] Tracking reflects the approved Decision 1 status and completed related-document updates.

Approving Decision 1 alone does not release the overall Coding Gate. Tracking and the Checklist require all blocking decisions to be approved, related contracts to be updated, and the Implementation Gate to be reviewed and explicitly set to **Ready** before Repository Prototype Coding or Prototype Tests begin.
