# Asset Trend Decision Freeze Tracking

## 1. Current Gate Status

All decisions begin as **Pending**. No Selected Option is recorded in this tracking table. Owners, approval dates, and contract update status remain unassigned until confirmed by the decision owners.

| Decision | Current Status | Owner | Approved Date | Related Documents Updated | Coding Gate |
|---|---|---|---|---|---|
| Feature Naming | Pending | — | — | No | Blocked |
| Account Eligibility | Pending | — | — | No | Blocked |
| Historical Boundary | Pending | — | — | No | Blocked |
| Monthly Point Definition | Pending | — | — | No | Blocked |
| Empty Month Handling | Pending | — | — | No | Blocked |
| Reconciliation Rule | Pending | — | — | No | Blocked |
| API Ownership | Pending | — | — | No | Blocked |
| Privacy Behavior | Pending | — | — | No | Blocked |

## 2. Decision Approval Flow

Use the approval workflow in `ADR-AssetTrendDecisionApprovalRecord.md` and the coding-unlock criteria in `AssetTrendDecisionFreezeChecklist.md`. This tracker records current status and contract-update progress only; it does not repeat decision rationale or approval evidence.

## 3. Document Update Impact

The decision-to-document impact mapping is maintained in `AssetTrendDecisionImpactMap.md`. Use that map to identify affected contracts; this table records whether required updates have been completed.

## 4. Coding Unlock Criteria

Repository Prototype Coding and Prototype Tests are allowed only after all of the following are complete:

- All blocking decisions are **Approved** by their decision owners.
- Related contracts are updated to reflect the approved decisions.
- The Implementation Gate has been reviewed and explicitly set to **Ready**.

Until every criterion is met, the Repository Prototype Coding and Prototype Tests remain blocked.

## 5. Current Recommendation

**Status:** Blocked

**Reason:** Decision items remain Pending.
