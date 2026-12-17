# Asset Trend Decision Meeting Sheet

## Decision 1: Feature Naming

Current Situation:
The Reports wireframe uses「淨資產趨勢」. The first-version UI/API/DTO names are not approved. The Checklist records Total Assets as a viable current-data candidate, not an approved decision.

Decision Needed:
Confirm the feature meaning and the approved product and technical names.

Options and decision context: See `AssetTrendDecisionFreezeChecklist.md` and `AssetTrendReadContract.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Decision 2: Account Eligibility

Current Situation:
Account eligibility is Pending. The Checklist lists `Cashflow`, `Saving`, and `Investment` as candidates. The existing V4 Assets scope is a reference, not an approved Asset Trend rule.

Decision Needed:
Confirm which accounts and account states are included, and how transfers are treated when only one side is eligible.

Options and decision context: See `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, and `AssetTrendRepositoryDesign.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Decision 3: Historical Boundary

Current Situation:
The `InitialBalance` effective date, earliest reliable historical date, history completeness, and soft-delete treatment are unresolved.

Decision Needed:
Define the reconstruction baseline and the historical boundary, including the treatment of soft-deleted transactions.

Options and decision context: See `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, and the detailed questions in `AssetTrendDecisionFreezeChecklist.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Decision 4: Monthly Point Definition

Current Situation:
Monthly points are proposed, but their meaning and cutoff are Pending.

Decision Needed:
Define what balance each monthly point represents.

Options and decision context: See `AssetTrendReadContract.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Decision 5: Empty Month Handling

Current Situation:
The behavior for months without transactions is Pending. Zero must not represent an unknown baseline or incomplete history.

Decision Needed:
Define how empty months are represented and distinguish them from unavailable or incomplete data.

Options and decision context: See `AssetTrendReadContract.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Decision 6: Reconciliation Rule

Current Situation:
The comparison with `CurrentBalance`, comparison cutoff, discrepancy handling, and allowed tolerance are unresolved. `CurrentBalance` is current-state data, not a historical balance source.

Decision Needed:
Define the reconciliation criteria and how discrepancies are recorded or handled.

Options and decision context: See `AssetTrendDecisionFreezeChecklist.md` and `AssetTrendRepositoryPrototypePlan.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Decision 7: API Ownership

Current Situation:
Monthly Report extension versus a separate Asset Trend API is undecided. The Checklist marks API ownership as a pre-coding decision.

Decision Needed:
Confirm the API owner and record when the full API contract will be finalized.

Options and decision context: See `AssetTrendApiContractDecision.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Decision 8: Privacy Behavior

Current Situation:
Privacy Behavior is Pending. Masking decisions for trend amounts, tooltip values, and chart labels have not been recorded.

Decision Needed:
Record the approved privacy behavior for each value or display element.

Options and decision context: See the privacy questions in `AssetTrendDecisionFreezeChecklist.md`.

Selected Option:

Reason:

Approval owner, approval date, and final approved reason are recorded in `ADR-AssetTrendDecisionApprovalRecord.md`.

---

## Approval Record

Record final approvers, names, dates, approved options, and reasons only in `ADR-AssetTrendDecisionApprovalRecord.md`. Its current status remains Pending.
