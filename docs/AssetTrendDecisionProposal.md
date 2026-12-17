# Asset Trend Decision Proposal

## Current Situation

The Decision Freeze Tracking table records all eight decisions as **Pending** and their Coding Gates as **Blocked**. The Approval Record has no selected options, owners, approval dates, or reasons. The Checklist still contains unanswered questions. This document compares only the candidate directions and impacts described in the current decision and design documents; it does not select or recommend a product or technical outcome.

The current data has `Account.InitialBalance`, `Account.CurrentBalance`, and dated transactions, but no liability model, historical balance snapshots, or established history-completeness rule. The proposed Read Contract is not an approved API or DTO contract. No API endpoint has been selected.

### Shared Record Updates After Any Decision Is Approved

For any selected option, record its approved value, reason, owner, and date in `ADR-AssetTrendDecisionApprovalRecord.md`; update the relevant status and contract-update fields in `AssetTrendDecisionFreezeTracking.md`; reflect the selected option's impacts in `AssetTrendDecisionImpactMap.md`; and update the decision outcome reference in `ADR-AssetTrendDecisionDraft.md`. Update `AssetTrendDecisionFreezeChecklist.md` if the approved outcome resolves or changes its open questions or coding criteria. These are future document actions, not actions taken by this proposal.

## Candidate Options

### Decision 1: Feature Naming and Data Meaning

#### Current Situation

The Reports wireframe says「淨資產趨勢」, while current data does not support a reliable assets-minus-liabilities calculation. The Checklist distinguishes Net Worth from Total Assets; neither the technical name nor final display name is approved.

#### Candidate Options

**Option A — Net Worth Trend**

- **Pros:** Matches the current wireframe wording and the familiar assets-minus-liabilities concept.
- **Cons:** Current data has no liability model or calculation rules, and currency and historical valuation rules are also unresolved. The current source data therefore cannot substantiate the claim.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`, and `DashboardV4FeatureIntent.md`. The decision would also need to define the liability and valuation contracts before any implementation.

**Option B — Asset Trend / Total Assets Trend**

- **Pros:** Accurately describes a total based on eligible account balances without claiming liabilities are subtracted; compatible with the current Account and Transaction data candidate.
- **Cons:** Requires reconciling the display name with the wireframe; does not itself solve account eligibility, currency, historical completeness, or point semantics.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`, and `DashboardV4FeatureIntent.md`.

#### Affected Documents and Surfaces

- **Contracts:** Read meaning and naming in `AssetTrendReadContract.md`; API and response naming in `AssetTrendApiContractDecision.md` and the eventual API contract.
- **Repositories:** `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`; a Net Worth meaning would require liability data/rules absent from the present design.
- **APIs:** Response/field/route terminology and documentation; endpoint ownership remains a separate decision.
- **Future maintenance:** Net Worth requires ongoing liability, currency, and historical valuation support. Total Assets avoids that claim but requires the UI, API, and repository names to remain aligned with the approved scope.

#### Open Questions

- Is the decision only about user-facing and technical naming, or does it also freeze the underlying data meaning?
- If Net Worth is pursued, what liability, currency, and valuation sources are authoritative?
- If Total Assets is used, what wording replaces the wireframe label?

#### Recommendation for Discussion

Resolve the supported data meaning and user-facing name together, and record any gap between the chosen claim and available data. This is a discussion sequence, not a choice between the options.

### Decision 2: Account Eligibility

#### Current Situation

The existing V4 Assets reader is a candidate scope: matching `UserId`, excluding deleted and system accounts, and applying no `AccountType` filter. The Checklist lists `Cashflow`, `Saving`, and `Investment` as account types to consider. Historical account eligibility is not recorded.

#### Candidate Options

**Option A — Reuse the existing V4 Assets eligibility**

- **Pros:** Aligns the trend's account filter with the existing current-assets reader and avoids introducing a new type filter.
- **Cons:** Applying current deletion state to historical periods may not reflect past eligibility; transfers with only one eligible side affect the aggregate on that side; investment valuation beyond recorded balances and movements remains unsupported.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, and `AssetTrendRepositoryPrototypePlan.md`.

**Option B — Define a new Asset Scope**

- **Pros:** Allows the included account types and account conditions to be tailored to the product's definition of assets.
- **Cons:** The scope is not yet specified; it could diverge from the existing current-assets total and requires explicit rules for negative balances, historical eligibility, and one-sided transfers.
- **If adopted, update:** The same seven decision and contract documents listed for Option A, with the approved `AccountType`, account-state, balance-sign, and transfer rules recorded in `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, and `AssetTrendRepositoryPrototypePlan.md`.

#### Affected Documents and Surfaces

- **Contracts:** Account scope and Total Assets meaning in `AssetTrendReadContract.md`; the approved scope must be reflected in the eventual API description.
- **Repositories:** Eligibility predicates, included-account aggregation, and transfer endpoint handling in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.
- **APIs:** The route may not change, but the meaning of returned `totalAssets` and empty/incomplete outcomes depends on eligible accounts.
- **Future maintenance:** Reusing the current scope reduces rule divergence but inherits limits in historical account-state data. A new scope requires consistent updates whenever account types or eligibility rules evolve.

#### Open Questions

- Which account types are included?
- Are negative balances included as signed amounts?
- How are deleted accounts treated for historical points?
- How does a transfer affect the total when only one side is eligible?

#### Recommendation for Discussion

Compare both scopes against the intended meaning of the Reports total, and explicitly discuss historical eligibility and one-sided transfers. No scope is preferred here.

### Decision 3: Historical Boundary

#### Current Situation

`InitialBalance` has no effective date. `CreatedAtUtc` is a possible fallback but is not approved; transactions can be backdated before account creation. The first available transaction does not establish an opening balance or prove earlier history is complete. A snapshot strategy is discussed separately from the current Prototype, which prohibits creating snapshots.

#### Candidate Options

**Option A — Approve an explicit effective date for `InitialBalance`**

- **Pros:** Defines when the opening balance becomes the reconstruction baseline and supports an explicit supported-history boundary.
- **Cons:** The date must be established for existing accounts; it does not prove that all subsequent transactions are complete.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, and `AssetTrendImplementationPlan.md`.

**Option B — Use `Account.CreatedAtUtc` as a baseline boundary or fallback**

- **Pros:** The timestamp exists on Account and could provide a candidate per-account start boundary.
- **Cons:** It is UTC timestamp data while `TransactionDate` is date-only; transactions before account creation are possible; creation time alone does not establish complete history.
- **If adopted, update:** The same decision and contract documents as Option A, recording timezone/date alignment and pre-creation transaction behavior in the Read Contract, Repository Design, Prototype Plan, and Checklist.

**Option C — Use the first available transaction date with an explicit opening-balance rule**

- **Pros:** Uses the observed transaction history to identify a candidate start point.
- **Cons:** A first transaction does not by itself establish the opening balance or completeness of earlier history; an additional opening-balance rule is required.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, and `AssetTrendImplementationPlan.md`.

**Option D — Use Account Balance Snapshots as a historical source**

- **Pros:** Recorded snapshots can preserve balances at their capture points and reduce dependence on replaying all later transaction edits.
- **Cons:** Requires a snapshot source and write process, does not automatically backfill earlier history, and introduces timing, gap, eligibility, and operational rules. It is outside the current Prototype boundary.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, and `AssetTrendImplementationPlan.md`. The Prototype Plan's no-snapshot boundary would need an explicit scope decision before any snapshot work.

#### Affected Documents and Surfaces

- **Contracts:** Supported historical start, completeness meaning, and unavailable-history semantics in `AssetTrendReadContract.md` and the eventual API contract.
- **Repositories:** Baseline initialization and required transaction scan range in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.
- **APIs:** Range validation and distinction between incomplete history and an ordinary empty series.
- **Future maintenance:** Transaction reconstruction can change after corrections or deletions and requires complete history. Snapshots can stabilize captured points but require ongoing snapshot operations and still leave pre-snapshot history unresolved.

#### Open Questions

- What is the effective date for each existing `InitialBalance`?
- What is the earliest period that can be claimed complete?
- How are pre-creation transactions, soft-deleted transactions, and missing history treated?
- Is transaction reconstruction sufficient, or is a snapshot source required?

#### Recommendation for Discussion

Keep the baseline rule, supported-history boundary, and source strategy as related but distinct questions. Confirm that a selected rule can be applied to existing account data before treating any historical point as complete.

### Decision 4: Monthly Point Definition

#### Current Situation

The Reports wireframe labels points by month, but neither a monthly cutoff nor the value represented by each point is approved. The Read Contract also records daily granularity as an alternative, while the repository plans currently focus on monthly points.

#### Candidate Options

**Option A — Month-start balance**

- **Pros:** Represents the balance at a consistent start-of-period boundary.
- **Cons:** Requires a defined immediately preceding balance and a precise rule for transactions at the boundary.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendImplementationPlan.md`, and `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md`.

**Option B — Month-end balance**

- **Pros:** Provides a consistent closing point for each calendar month.
- **Cons:** Requires exact inclusive/exclusive cutoff rules; a current partial month must not be presented as a completed month-end value.
- **If adopted, update:** The same documents listed for Option A, including explicit partial-month and boundary cases in the Read Contract and Prototype Plan.

**Option C — Balance on the last transaction day of the month**

- **Pros:** Ties a point to an observed transaction date.
- **Cons:** It is not necessarily the month-end balance when no later transaction occurs; the point label and chart interpretation need to make this distinction clear.
- **If adopted, update:** The same documents listed for Option A, documenting the transaction-day cutoff and output label in the Read Contract, Repository Design, and Prototype Plan.

**Option D — Monthly average**

- **Pros:** Represents an average over the period rather than a single cutoff balance.
- **Cons:** Requires a precise averaging definition and finer-grained balance history; simple monthly movement aggregation may be insufficient.
- **If adopted, update:** The same decision and contract documents as Option A, with the calculation grain and expected test scenarios specified in the Repository Design, Prototype Plan, and Coding Task Breakdown.

**Option E — Period closing balance with an explicitly defined cutoff**

- **Pros:** Can express a closing value for a requested period, provided the cutoff is made precise.
- **Cons:** “Closing” is ambiguous until the cutoff and relationship to month-end are defined.
- **If adopted, update:** The same documents listed for Option A, defining the exact cutoff in the Read Contract and translating it into repository query and test criteria.

**Option F — Daily rather than monthly granularity**

- **Pros:** Offers finer-grained detail.
- **Cons:** Increases point volume and requires reliable daily history and daily cutoff semantics; it differs from the month-labeled wireframe.
- **If adopted, update:** `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`, and `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md`.

#### Affected Documents and Surfaces

- **Contracts:** Point meaning, period representation, requested range, and partial-period rules in `AssetTrendReadContract.md` and the eventual API contract.
- **Repositories:** Query cutoff, movement ordering/grouping, and possible aggregation grain in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.
- **APIs:** Period/range parameters and `points[].period` interpretation; response size and granularity depend on the choice.
- **Future maintenance:** A precise rule stabilizes tests and chart interpretation. Monthly averages or daily points require more detailed data processing than a single monthly closing cutoff.

#### Open Questions

- Is the intended granularity monthly or daily?
- What exact instant/date does a point represent?
- How are current partial periods and range boundaries represented?
- Does「本週」map to any monthly trend request?

#### Recommendation for Discussion

Choose the granularity and point meaning together, then specify cutoff and partial-period behavior precisely enough that the same point can be reproduced by the Repository and tests. No point convention is selected here.

### Decision 5: Empty Month Handling

#### Current Situation

A month without transactions may still have a known balance. Zero must not be used to mean an unknown baseline or incomplete history. The Read Contract also leaves the shape of an entirely empty series (`points = []` versus `points = null`) open.

#### Candidate Options

**Option A — Omit months without points**

- **Pros:** Avoids inventing values when no qualifying point can be established.
- **Cons:** May create chart gaps and must distinguish a known unchanged balance from an unknown/incomplete balance.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, and `AssetTrendImplementationPlan.md`.

**Option B — Return zero for an empty month**

- **Pros:** Produces a regular series with a numeric point for each requested month.
- **Cons:** Can falsely represent unknown or incomplete history as zero assets; the existing docs explicitly warn against using zero as an unknown-baseline fallback.
- **If adopted, update:** The same documents listed for Option A, with an explicit rule preventing unknown/incomplete history from being represented as zero.

**Option C — Carry forward the previous known balance**

- **Pros:** Represents an unchanged balance when the prior value is known and history is complete.
- **Cons:** Requires a known baseline and rules for account additions, deletions, and eligibility changes; cannot resolve unknown or incomplete history.
- **If adopted, update:** The same documents listed for Option A, specifying carry-forward behavior and completeness constraints in the Read Contract, Repository Design, and Prototype Plan.

**Empty-series representation (separate contract detail)**

- `points = []`: simple non-null collection, but does not explain whether there are no eligible accounts, no data, or incomplete history.
- `points = null`: could signal unavailable data only if that meaning is explicit, but requires null handling and a distinction from an ordinary empty result.
- **If either representation is adopted, update:** `AssetTrendReadContract.md`, `AssetTrendApiContractDecision.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendApplicationServiceDesign.md`, and `AssetTrendImplementationPlan.md`.

#### Affected Documents and Surfaces

- **Contracts:** Empty-month and empty-series semantics in `AssetTrendReadContract.md` and the eventual API contract.
- **Repositories:** Point generation and carry-forward/omission behavior in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.
- **APIs:** Whether an empty array, null, or another explicit incomplete/unavailable outcome is returned.
- **Future maintenance:** Explicit semantics prevent charts and consumers from treating missing knowledge as a real zero or stale value.

#### Open Questions

- Does a month with no transactions still receive a point when its balance is known?
- How does the response distinguish no eligible accounts from unknown/incomplete history?
- Is the empty series a non-null empty collection or a distinct unavailable state?

#### Recommendation for Discussion

Discuss empty months separately from unknown history and from a wholly empty response. Specify each outcome in contract terms; do not equate any of them implicitly.

### Decision 6: Reconciliation Rule

#### Current Situation

`CurrentBalance` is current-state data, not a historical balance source. A comparison is meaningful only when reconstructed values and current balances use the same as-of point and eligible-account scope. The allowed tolerance and mismatch handling are unresolved.

#### Candidate Options

The documents identify decision dimensions rather than complete, mutually exclusive policies:

**Comparison basis — compare at a matching as-of point and account scope**

- **Pros:** Makes the comparison like-for-like and can assess reconstruction feasibility at that point.
- **Cons:** Does not validate arbitrary historical points; a mismatch in cutoff or scope makes results inconclusive.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, and `AssetTrendImplementationPlan.md`.

**Tolerance — exact equality or an explicitly approved non-zero threshold**

- **Pros:** Exact equality is unambiguous; a non-zero threshold can define how small differences are assessed.
- **Cons:** Exact equality may classify any difference as a mismatch; a non-zero threshold requires an agreed value and rationale. The current documents do not define that threshold.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendRepositoryPrototypePlan.md`, and `AssetTrendImplementationPlan.md`.

**Mismatch handling — report for investigation, suppress an affected result, or define another explicit rule**

- **Pros:** Reporting preserves diagnostic information; suppression can avoid presenting a result known to fail the approved completeness/reconciliation rule.
- **Cons:** Reporting alone does not define whether a result is publishable; suppression affects series completeness and needs explicit API/UI handling. The documents do not choose between these behaviors.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, and `AssetTrendImplementationPlan.md`.

#### Affected Documents and Surfaces

- **Contracts:** Reconciliation/completeness and any suppressed/unavailable result semantics in the Read Contract and eventual API contract.
- **Repositories:** Comparison cutoff, account matching, difference calculation, and validation reporting in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.
- **APIs:** Only affected if a discrepancy or incomplete result changes what the API returns; the current response shape does not define such metadata.
- **Future maintenance:** Explicit cutoff, tolerance, and discrepancy policy make results reproducible; otherwise later data corrections can yield unexplained differences or inconsistent acceptance.

#### Open Questions

- What exact date/cutoff and account set are compared?
- Is equality exact, or is a non-zero tolerance approved?
- Are differences reported, do they suppress a result, or is another handling rule required?
- What is the outcome when comparable current-state data is unavailable?

#### Recommendation for Discussion

Decide the comparison basis, tolerance, and discrepancy handling as separate dimensions. Record which outcomes are validation-only versus whether they affect returned trend points; this proposal does not bundle them into a chosen rule.

### Decision 7: API Ownership

#### Current Situation

The existing `GET /api/reports/monthly` endpoint represents a selected month. Asset Trend represents multiple periods and has no endpoint yet. Endpoint ownership is Pending; neither a route nor a response contract is approved.

#### Candidate Options

**Option A — Extend `GET /api/reports/monthly` with an `assetTrend` field**

- **Pros:** The Reports page could request monthly-report and trend data in one request.
- **Cons:** Adds trend responsibility to a selected-month endpoint, enlarges its response, and may constrain range, annual, or custom-period behavior.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendApiContractDecision.md`, `AssetTrendReadContract.md`, `AssetTrendApplicationServiceDesign.md`, and `AssetTrendImplementationPlan.md`. The existing Monthly Report contract documentation and its consumer-impact documentation would also need review.

**Option B — Add a separate Asset Trend endpoint**

- **Pros:** Gives the trend a focused API responsibility and allows its period range and lifecycle to evolve separately from the selected-month report.
- **Cons:** Adds an endpoint and a separate frontend query/loading/error lifecycle; separate requests may observe different data states unless consistency is defined.
- **If adopted, update:** The same decision and contract documents listed for Option A, documenting the selected route and response behavior in `AssetTrendApiContractDecision.md`, `AssetTrendReadContract.md`, `AssetTrendApplicationServiceDesign.md`, and `AssetTrendImplementationPlan.md`.

#### Affected Documents and Surfaces

- **Contracts:** Endpoint ownership, request range, response shape, empty/incomplete-history behavior in `AssetTrendApiContractDecision.md` and `AssetTrendReadContract.md`.
- **Repositories:** The underlying trend query remains governed by `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`; ownership does not settle calculation rules.
- **APIs:** Option A changes the existing Monthly Report contract and consumers; Option B introduces a separate route and loading/error lifecycle.
- **Future maintenance:** A combined response couples report and trend evolution; a separate endpoint separates responsibilities but adds a request and consistency considerations.

#### Open Questions

- Which endpoint owns the trend?
- What is the range contract and maximum supported period?
- Is cross-section read consistency required?
- When must API ownership be decided relative to the Repository Prototype, and when is the full request/response contract finalized?

#### Recommendation for Discussion

Compare the ownership options against the selected period/range behavior and the existing Monthly Report's single-month responsibility. Clarify the ownership-versus-full-contract timing without treating either endpoint as selected.

### Decision 8: Privacy Behavior

#### Current Situation

The Checklist asks whether to mask the trend amount, tooltip value, and chart labels or other values that reveal the amount. The Read Contract says the frontend should use the existing `privacyDisplayStore`; the DTO should contain raw numeric data rather than masked display strings. No per-element masking decision is recorded.

#### Candidate Options

The source documents do not define bundled Option A/Option B choices. They identify three display elements whose behavior must be decided separately:

- Trend amount: masked or visible when Privacy Mode is enabled.
- Tooltip value: masked or visible when Privacy Mode is enabled.
- Chart labels or other amount-revealing values: masked or visible when Privacy Mode is enabled.

**Per-element masking choices**

- **Pros:** A complete per-element matrix makes visible values and privacy behavior explicit.
- **Cons:** Inconsistent choices across chart, tooltip, and labels may still reveal an amount through an unmasked element; each rendering surface must remain synchronized.
- **If adopted, update:** `ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, and `AssetTrendImplementationPlan.md`. The UI behavior/feature-intent documentation should be reviewed for the final display rule.

#### Affected Documents and Surfaces

- **Contracts:** The Read Contract's privacy statement and any API documentation that describes exposed raw values. The current documents place masking in the frontend and do not propose pre-masked DTO strings.
- **Repositories:** No repository calculation rule is identified as changing for a display-only privacy decision.
- **APIs:** The candidate response remains raw numeric data under the current Read Contract; any change to that boundary would require a separately documented contract decision.
- **Future maintenance:** A complete rule must cover every amount-revealing surface as UI elements evolve, and should remain aligned with the existing `privacyDisplayStore`.

#### Open Questions

- Which of the three display elements must be masked?
- Are there other amount-revealing chart details to include?
- Does the current frontend privacy behavior cover the selected elements without changing the raw API contract?

#### Recommendation for Discussion

Review the amount, tooltip, and labels as separate visible surfaces and record the behavior for each, including any newly identified amount-revealing element. This proposal does not choose which elements are masked.

## Recommendation for Discussion

Use the decision owners' meeting to confirm the candidate options and open questions above, then record each selected option and reason in the Approval Record and update affected contracts before the Coding Gate is reviewed. This process recommendation does not select an option, resolve a pending decision, or authorize Coding.
