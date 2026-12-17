# Asset Trend Decision Meeting Agenda

## 1. Meeting Objective

- Complete the decisions required to reach Decision Freeze.
- Do not perform Coding during this meeting.
- Do not directly modify or implement a Repository, API, or DTO.
- All listed decisions are currently Pending; this agenda records no selected options.

## 2. Decision Items

Decision owners are currently Pending / unassigned in the Comparison Matrix and Approval Record. Designate the required decision owner(s) during meeting preparation or at the meeting, and record formal ownership in the Approval Record.

### 1. Feature Naming

- **Current Status:** Pending. The wireframe says「淨資產趨勢」; the final name and data meaning are not approved.
- **Available Options:** Net Worth Trend; Asset Trend / Total Assets Trend.
- **Decision Required:** Confirm the data meaning and consistent product, API, and DTO names.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`, `DashboardV4FeatureIntent.md`.
- **Required Owner:** Pending / unassigned; designate the decision owner.

### 2. Account Eligibility

- **Current Status:** Pending. The existing V4 Assets filter is a candidate reference; account types, historical eligibility, negative balances, and one-sided transfers remain unresolved.
- **Available Options:** Reuse existing V4 Assets eligibility; define a new Asset Scope. The Checklist also lists `Cashflow`, `Saving`, and `Investment` as account types to consider; these are not an approved scope.
- **Decision Required:** Confirm included accounts and account states, negative-balance treatment, historical eligibility, and transfer handling when only one side is eligible.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`.
- **Required Owner:** Pending / unassigned; designate the decision owner.

### 3. Historical Boundary

- **Current Status:** Pending. `InitialBalance` has no effective date; `CreatedAtUtc`, transaction history, and snapshots are discussed as possible sources, but no baseline or reliable-history boundary is approved.
- **Available Options:** Define an explicit `InitialBalance` effective date; use `CreatedAtUtc` as a boundary/fallback; use the first available transaction date with an explicit opening-balance rule; use balance snapshots as a historical source. These options are described at different levels of detail across documents and are not a reconciled or ranked set.
- **Decision Required:** Confirm the baseline, earliest reliable historical date, history-completeness expectations, and treatment of backdated or soft-deleted transactions.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`.
- **Required Owner:** Pending / unassigned; designate the decision owner.

### 4. Monthly Point Definition

- **Current Status:** Pending. Monthly points are proposed, but their meaning, cutoff, range, and granularity are not approved.
- **Available Options:** Month-start balance; month-end balance; balance on the last transaction day; monthly average; period closing balance with a defined cutoff; daily rather than monthly granularity. Source documents list these with differing levels of detail.
- **Decision Required:** Define the point value and cutoff, supported granularity and ranges, and how partial periods are represented.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`, `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md`.
- **Required Owner:** Pending / unassigned; designate the decision owner.

### 5. Empty Month Handling

- **Current Status:** Pending. The month-level behavior and representation of an entirely empty series are both unresolved. Zero must not represent an unknown baseline or incomplete history.
- **Available Options:** For a month, omit it, return zero, or carry forward a previous known balance. For an entirely empty series, the Read Contract discusses `points = []` versus `points = null`; these are distinct response-level questions.
- **Decision Required:** Define month-level behavior and separately define empty-series and incomplete/unavailable-history semantics.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendApplicationServiceDesign.md`, `AssetTrendImplementationPlan.md`.
- **Required Owner:** Pending / unassigned; designate the decision owner.

### 6. Reconciliation Rule

- **Current Status:** Pending. Comparison cutoff, matching account scope, tolerance, and discrepancy handling are unresolved. `CurrentBalance` is current-state data, not a historical balance source.
- **Available Options:** The documents describe policy dimensions, not a complete A/B set: compare at a matching as-of point and scope; choose exact equality or an explicitly approved non-zero tolerance; report discrepancies for investigation, suppress affected results, or define another explicit handling rule.
- **Decision Required:** Decide whether reconciliation is required and define the comparison basis, tolerance, and pass/fail/inconclusive or discrepancy handling.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`.
- **Required Owner:** Pending / unassigned; designate the decision owner.

### 7. API Ownership

- **Current Status:** Pending. The endpoint owner and when the full API contract must be finalized are unresolved.
- **Available Options:** Extend `GET /api/reports/monthly` with an `assetTrend` field; add a separate Asset Trend endpoint.
- **Decision Required:** Confirm API ownership and resolve whether pre-prototype approval requires API ownership, the full request/response contract, or both. See Conflict 1.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendApiContractDecision.md`, `AssetTrendReadContract.md`, `AssetTrendApplicationServiceDesign.md`, `AssetTrendImplementationPlan.md`.
- **Required Owner:** Pending / unassigned; designate the decision owner.

### 8. Privacy Behavior

- **Current Status:** Pending. Masking behavior for trend amounts, tooltip values, and chart labels or other amount-revealing elements has not been approved.
- **Available Options:** For each display element, mask or show while Privacy Mode is enabled. The documents do not define bundled Option A/Option B packages.
- **Decision Required:** Decide the behavior for each display element and confirm alignment with the existing `privacyDisplayStore` and the raw-numeric API response boundary.
- **Affected Documents:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendImplementationPlan.md`, and relevant UI behavior/feature-intent documentation.
- **Required Owner:** Pending / unassigned; designate the decision owner.

## 3. Conflict Discussion

### Conflict 1: API Contract Timing

- **Checklist description:** `AssetTrendDecisionFreezeChecklist.md` §8 includes approval of the API and response contract among the requirements before Repository Prototype Coding.
- **Impact Map description:** `AssetTrendDecisionImpactMap.md` Dependency Order shows Decision → Contract Update → Prototype → Validation → API → Frontend, placing API after Prototype and Validation.
- **Question to resolve:** Before Repository Prototype Coding, must API ownership alone be decided, must the complete request/response contract be approved, or are both required? Which document will define the authoritative gate sequence after this is clarified?
- **Status:** Unresolved. Do not infer a Coding Gate change from either sequence alone.

### Conflict 2: ADR vs Approval Record Responsibility

- **ADR responsibility as currently stated:** `ADR-AssetTrendDecisionDraft.md` owns shared decision context and consequences; it says approved per-item selections and reasons are recorded in the Approval Record and referenced by the ADR.
- **Approval Record responsibility as currently stated:** `ADR-AssetTrendDecisionApprovalRecord.md` is the sole source of truth for formal approval attribution, approved options, owners, dates, and reasons.
- **Conflicting wording:** `AssetTrendDocumentationCleanupReport.md` §3 says the ADR owns decision outcomes and rationale, while §4 and the ADR/Approval Record assign final approved per-item values to the Approval Record.
- **Question to resolve:** Does the ADR contain final decision outcomes and rationale, or does it reference the Approval Record as the canonical per-item approval record? Align ownership wording so the meeting outcome and approval evidence are auditable.
- **Status:** Unresolved; this agenda does not select an ownership model.

## 4. Decision Recording Rules

After decisions are made, update the existing records according to the responsibility model confirmed by the decision owners:

1. **Meeting Sheet:** Record meeting discussion and the outcome to be formalized; do not treat meeting notes alone as final approval evidence.
2. **ADR:** Update decision context and the decision summary or reference in line with the ownership clarification from Conflict 2.
3. **Approval Record:** Record each formally approved **Selected Option**, **Reason**, **Owner**, and **Approval Date**.
4. **Tracking:** Update per-item status and contract-update progress; change the Coding Gate only after its criteria have been met and reviewed.

Keep undecided items Pending. Do not infer missing owners, reasons, dates, or approval from a discussion.

## 5. Exit Criteria

Before the Coding Gate can be reviewed for release:

- All eight Decision Items have explicit outcomes recorded; no item is treated as decided by implication.
- The Approval Record is complete for approved items, including Selected Option, Reason, Owner, and Approval Date.
- Tracking reflects the approved statuses and completion of related contract updates.
- Relevant Contracts are updated to match the approved decisions.
- Conflict 1's API-related pre-coding requirement is clarified and reflected consistently in the gate criteria and dependency sequence; Conflict 2's record ownership is clear enough to verify approvals.
- The Checklist criteria are verified and the gate is explicitly reviewed and set to Ready in Tracking before any Repository Prototype Coding begins.

Until these criteria are met, the Coding Gate remains Blocked and this agenda does not authorize Coding.
