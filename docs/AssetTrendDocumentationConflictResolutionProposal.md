# Asset Trend Documentation Conflict Resolution Proposal

This proposal records alternatives for resolving the conflicts identified in the reviewed documents. It does not select an option, approve a decision, or change the Coding Gate.

## 1. Conflict Summary

### C-01: API Contract Timing and Repository Prototype Gate

- **Document A:** `AssetTrendDecisionFreezeChecklist.md` §8
- **Document B:** `AssetTrendDecisionImpactMap.md`, Dependency Order
- **Conflict:** The Checklist requires the API and response contract to be approved before Repository Prototype Coding. The Impact Map places API after Prototype and Validation. The Consistency Review also notes that `AssetTrendDecisionFreezeTracking.md` does not clarify whether the pre-coding requirement means API ownership only or the complete request/response contract. The Cleanup Report §5 calls out the same timing question but does not resolve it.
- **Impact scope:** Coding Gate prerequisites, the order of Repository Prototype and API work, and the documents that describe contract readiness.
- **Blocks Coding:** **Yes.** The documents do not establish an unambiguous API-related precondition for entering Repository Prototype Coding.

### C-02: Source of Truth for Final Decision Outcomes and Rationale

- **Document A:** `AssetTrendDocumentationCleanupReport.md` §3
- **Document B:** `AssetTrendDocumentationCleanupReport.md` §4 and `ADR-AssetTrendDecisionDraft.md` Decision/Rationale, read with `ADR-AssetTrendDecisionApprovalRecord.md`
- **Conflict:** Cleanup Report §3 says the ADR owns decision outcomes and rationale. Its §4 assigns final approved options and reasons to the Approval Record. The ADR says approved per-item selections and reasons are recorded in the Approval Record and that it will reference them; the Approval Record identifies itself as the sole source of truth for formal approval attribution and approved options.
- **Impact scope:** Where approved decisions and reasons are recorded, which record must be updated after a meeting, and how approval completeness is verified.
- **Blocks Coding:** **Not directly by itself.** It may create uncertainty in the approval evidence reviewed at the Coding Gate, which remains blocked for the pending decisions and contract updates.

## 2. Resolution Options

### C-01: API Contract Timing and Repository Prototype Gate

#### Option A: Keep Document A (`AssetTrendDecisionFreezeChecklist.md`) as Source of Truth

- **Description:** Treat §8 as authoritative: the API and response contract approval it specifies is a prerequisite to Repository Prototype Coding.
- **Pros:**
  - Keeps the detailed Coding Gate criteria in the document assigned that role by the Cleanup Report.
  - Gives the gate reviewer a direct criterion for determining whether API-related approval is complete.
- **Cons:**
  - The Impact Map's API-after-Prototype sequence would need to be reconciled with the gate.
  - The scope of the pre-coding API requirement still needs clarification: API ownership, the full contract, or both.
- **Affected documents:** `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDocumentationCleanupReport.md`, and `AssetTrendDocumentationConsistencyReview.md`. The ADR Draft may also need a matching reference if its gate wording is expanded.

#### Option B: Keep Document B (`AssetTrendDecisionImpactMap.md`) as Source of Truth

- **Description:** Treat the Dependency Order as authoritative: Prototype and Validation precede API work.
- **Pros:**
  - Preserves the staged sequence currently shown in the Impact Map.
  - Separates the prototype/validation stages from the later API stage in that diagram.
- **Cons:**
  - The Checklist currently makes API and response contract approval part of the pre-coding gate; this criterion would need reconciliation.
  - The documents would still need to clarify whether API ownership is a separate pre-prototype decision even if later API work follows validation.
- **Affected documents:** `AssetTrendDecisionImpactMap.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDocumentationCleanupReport.md`, and `AssetTrendDocumentationConsistencyReview.md`. The ADR Draft may also need a matching reference if its gate wording is expanded.

### C-02: Source of Truth for Final Decision Outcomes and Rationale

#### Option A: Keep Document A (`AssetTrendDocumentationCleanupReport.md` §3) as Source of Truth

- **Description:** Treat the statement that the ADR owns decision outcomes and rationale as authoritative.
- **Pros:**
  - Keeps the approved decision and its rationale together in the ADR.
  - Gives the ADR a direct role as the final decision record, consistent with the broad wording in §3.
- **Cons:**
  - The Cleanup Report §4 and the current ADR and Approval Record wording assign approved per-item values to the Approval Record.
  - The ADR and Approval Record would need explicit alignment on whether selected options and reasons are recorded in one place or duplicated.
- **Affected documents:** `AssetTrendDocumentationCleanupReport.md` §§3–4, `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeChecklist.md`, and `AssetTrendDocumentationConsistencyReview.md`.

#### Option B: Keep Document B (`AssetTrendDocumentationCleanupReport.md` §4 and the ADR/Approval Record's explicit references) as Source of Truth

- **Description:** Treat the ADR as the source for context and consequences, and the Approval Record as the source for final approved options, reasons, owners, dates, and approval evidence.
- **Pros:**
  - Aligns with the current ADR statement that it references per-item approvals recorded in the Approval Record.
  - Aligns with the Approval Record's explicit sole-source-of-truth statement for formal approval details.
  - Separates decision context from approval attribution and evidence.
- **Cons:**
  - Cleanup Report §3's broader sentence would need to be clarified.
  - Readers must follow the ADR reference to find the approved per-item values and reasons.
- **Affected documents:** `AssetTrendDocumentationCleanupReport.md` §3, `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, and `AssetTrendDocumentationConsistencyReview.md`. Checklist references may be reviewed for consistency, but its current instruction already sends approved options and reasons to the Approval Record.

No option is selected in this proposal.

## 3. Recommended Ownership Model

The following is a **proposed responsibility model for review**, not an approved source-of-truth decision:

| Document | Proposed responsibility | Ownership question that remains open |
|---|---|---|
| `ADR-AssetTrendDecisionDraft.md` | Decision context, constraints, consequences, and a concise decision summary or reference. | Whether the ADR stores final per-item outcomes and rationale or references their canonical record remains part of C-02. |
| `ADR-AssetTrendDecisionApprovalRecord.md` | Approval evidence, including selected option, reason, decision owner, and approval date. | Whether it is also the canonical source for all final per-item outcomes remains part of C-02. |
| `AssetTrendDecisionFreezeChecklist.md` | Detailed decision questions, implementation boundaries, and Coding Gate criteria. | Its API-related pre-coding criterion must be reconciled with the dependency order under C-01. |
| `AssetTrendDecisionFreezeTracking.md` | Live per-decision status, contract-update progress, and current Coding Gate state. | The API-related gate status should reference the clarified criterion without duplicating it. |
| Relevant contract documents | Approved technical semantics and implementation constraints within each contract's scope. | Contract updates follow the related decisions and approval process; they do not independently select product decisions. |
| `AssetTrendDecisionImpactMap.md` | Option-to-layer, document, code-area, and risk impacts. | Its dependency diagram's relationship to gate prerequisites must be clarified under C-01. |
| `AssetTrendDecisionMeetingSheet.md` | Meeting discussion inputs and proposed selections/reasons for the meeting. | Meeting entries are not approval evidence until recorded through the approval process. |
| `AssetTrendDecisionComparisonMatrix.md` | Side-by-side comparison of pending decision information. | It remains a comparison aid, not the source of approved outcomes or live gate status. |

## 4. Decision Required Before Coding

These items require human confirmation. This list records open areas and does not choose answers.

### Product Decision

- Confirm the approved feature naming and whether the intended product meaning is Total Assets or Net Worth.
- Confirm account eligibility and the user-visible behavior for period points and empty months.
- Confirm Privacy Mode behavior for trend amounts and visible chart details.
- Confirm the API ownership decision as a product/API boundary choice.

### Domain Decision

- Confirm the historical boundary and whether the available starting balance and transaction history support the intended reconstruction.
- Confirm account and transfer eligibility over historical periods, including treatment of one-sided in-scope transfers.
- Confirm monthly point meaning, range boundaries, and empty-month semantics.
- Confirm the reconciliation rule, comparison scope, and handling of discrepancies.

### Technical Decision

- Resolve C-01: define whether API ownership, the complete API/response contract, or both must be settled before Repository Prototype Coding, and align the gate criteria and dependency order.
- Confirm the contract updates required for the approved product and domain decisions.
- Confirm that the Repository Prototype boundary and validation criteria match the approved contracts before authorizing its Coding Gate.
- Resolve C-02's document ownership wording so that the ADR, Approval Record, Checklist, and Tracking consistently identify where decisions, evidence, criteria, and live status belong.

## 5. Final Status

- **Can the team enter a Decision Meeting?** Yes, for discussion of the pending decisions and the two documentation conflicts. This proposal does not constitute approval.
- **Can the Coding Gate be lifted?** No conclusion to lift it can be drawn from this proposal. Human decisions, required contract updates, approval evidence, and a gate review remain outstanding.
- **Is Repository Prototype Coding still prohibited?** Yes. The reviewed documents state that the decisions remain pending and the implementation gate remains blocked. This proposal does not authorize coding.
