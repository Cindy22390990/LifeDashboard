# Asset Trend Decision Comparison Matrix

## Status and Reading Notes

All eight decision items are **Pending**. The Approval Record has no selected options or approved owners, the Tracking table marks every Coding Gate **Blocked**, and the Checklist has unresolved questions. This matrix does not select, rank, or recommend an option.

The “Recommended Discussion Order” entries are agenda sequence only. They follow the item order in `AssetTrendDecisionFreezeTracking.md`; they are not priority rankings and do not rank candidate options.

Where source documents use different levels of detail, the difference is called out below without reconciling it into a new rule. “Affected Repository” and “Affected API” name design/contract documents or surfaces; they do not authorize implementation.

For any eventual approval, the shared decision records are `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, and `ADR-AssetTrendDecisionDraft.md`. `AssetTrendDecisionImpactMap.md` may also need its selected-impact entry updated, and `AssetTrendDecisionFreezeChecklist.md` may need its open questions or gate criteria updated. These are document dependencies, not selected outcomes.

## Decision Summary

| Decision | Decision Status | Decision Owner | Discussion Agenda |
|---|---|---|---:|
| Feature Naming | Pending | Pending / unassigned | 1 |
| Account Eligibility | Pending | Pending / unassigned | 2 |
| Historical Boundary | Pending | Pending / unassigned | 3 |
| Monthly Point Definition | Pending | Pending / unassigned | 4 |
| Empty Month Handling | Pending | Pending / unassigned | 5 |
| Reconciliation Rule | Pending | Pending / unassigned | 6 |
| API Ownership | Pending | Pending / unassigned | 7 |
| Privacy Behavior | Pending | Pending / unassigned | 8 |

## Decision 1: Feature Naming and Data Meaning

### Current Situation

The Reports wireframe uses「淨資產趨勢」. The current system has no liability model, and the final product and technical names are not approved. The Checklist distinguishes Net Worth from Total Assets; the ADR says Total Assets is the candidate meaning if the feature uses current data.  
**Sources:** `ADR-AssetTrendDecisionDraft.md` — Context, Constraints Carried Forward; `AssetTrendDecisionFreezeChecklist.md` — §1, §2; `AssetTrendDecisionImpactMap.md` — Feature Naming rows; `AssetTrendDecisionProposal.md` — Decision 1.

### Candidate Options

| Option | Pros | Cons |
|---|---|---|
| Net Worth Trend | Matches the current wireframe wording and the assets-minus-liabilities concept. | Current data has no liability model or calculation rules; currency and historical valuation rules are unresolved, so the current data cannot substantiate the claim. |
| Asset Trend / Total Assets Trend | Describes eligible account balances without implying liabilities are subtracted; compatible with the current Account and Transaction data candidate. | Requires reconciling the display name with the wireframe; does not resolve account scope, currency, historical completeness, or point semantics. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`, and `DashboardV4FeatureIntent.md`.

### Affected Contracts

`AssetTrendReadContract.md` data meaning and terminology; API/response naming in `AssetTrendApiContractDecision.md` and the eventual API contract.

### Affected Repository

`AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`. A Net Worth meaning would require liability data and rules not present in the current repository design.

### Affected API

The response field, route, and documentation terminology may be affected. Endpoint ownership is a separate Pending decision.

### Risk

The name can claim more than the data computes, or the UI, repository, and API may use inconsistent terminology.

### Long-term Maintainability

Net Worth requires ongoing liability, currency, and historical valuation support. Total Assets avoids that claim but requires names and definitions to remain aligned as account scope evolves.

### Decision Owner

Pending / unassigned in `ADR-AssetTrendDecisionApprovalRecord.md` and `AssetTrendDecisionFreezeTracking.md`.

### Recommended Discussion Order

Agenda item 1, following the Tracking order. Discuss data meaning and naming together; this does not favor either option.

### Source Differences

The Checklist presents Net Worth and Total Assets as data-meaning options (§2), while the ADR says Total Assets is the candidate if current data is used (Constraints Carried Forward). The Impact Map lists both names as impact options. These descriptions do not record an approval; the conditional ADR statement is not a selected option.

## Decision 2: Account Eligibility

### Current Situation

The existing V4 Assets reader is a candidate filter: matching `UserId`, excluding deleted and system accounts, with no `AccountType` filter. The Checklist identifies `Cashflow`, `Saving`, and `Investment` as account types to consider and leaves inclusion, negative balances, historical eligibility, and one-sided transfers open.  
**Sources:** `AssetTrendDecisionFreezeChecklist.md` — §3; `AssetTrendDecisionImpactMap.md` — Account Scope rows; `AssetTrendRepositoryDesign.md` — §5; `AssetTrendRepositoryPrototypePlan.md` — §4; `AssetTrendDecisionProposal.md` — Decision 2.

### Candidate Options

| Option | Pros | Cons |
|---|---|---|
| Reuse existing V4 Assets eligibility | Aligns the trend filter with the current-assets reader and avoids introducing a new type filter. | Applying current deletion state to historical periods may not reflect past eligibility; one-sided eligible transfers affect the aggregate on that side; investment valuation beyond recorded balances and movements remains unsupported. |
| Define a new Asset Scope | Allows included account types and account conditions to be tailored to the product definition of assets. | The scope is unspecified; it may diverge from the existing current-assets total and requires explicit rules for negative balances, historical eligibility, and one-sided transfers. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, and `AssetTrendImplementationPlan.md`.

### Affected Contracts

Account scope and the meaning of `totalAssets` in `AssetTrendReadContract.md`; the approved scope must be reflected in the eventual API description.

### Affected Repository

Eligibility filters, included-account aggregation, and transfer endpoint handling in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.

### Affected API

The route may remain unchanged, but `totalAssets` meaning and empty/incomplete outcomes depend on eligible accounts.

### Risk

The returned total may diverge from the existing V4 assets total, or historical totals may use present-day deletion state without historical eligibility evidence.

### Long-term Maintainability

Reusing the existing scope reduces rule divergence but inherits its historical-data limits. A new scope requires coordinated updates when account types, states, or transfer rules change.

### Decision Owner

Pending / unassigned.

### Recommended Discussion Order

Agenda item 2, following the Tracking order. Discuss account types and account conditions alongside historical eligibility and one-sided transfers; no option is ranked.

### Source Differences

The Proposal and Impact Map frame the alternatives as “existing V4 Assets eligibility” versus “new Asset Scope.” The Checklist instead lists account types and questions without labeling those two approaches Option A/B. The descriptions vary in framing, not in an approved rule.

## Decision 3: Historical Boundary

### Current Situation

`InitialBalance` has no effective date. `CreatedAtUtc` is a possible but unapproved fallback; transactions may be backdated before account creation. The first available transaction does not itself establish an opening balance or complete history. The Prototype Plan prohibits creating snapshots, while the Read Contract and Repository Design describe snapshots as a possible data source.  
**Sources:** `AssetTrendReadContract.md` — §5, §9; `AssetTrendRepositoryDesign.md` — §6, §7; `AssetTrendRepositoryPrototypePlan.md` — §§5, 8, 9; `AssetTrendDecisionFreezeChecklist.md` — §4; `AssetTrendDecisionImpactMap.md` — Historical Reconstruction rows; `AssetTrendDecisionProposal.md` — Decision 3.

### Candidate Options

| Option | Pros | Cons |
|---|---|---|
| Define an explicit effective date for `InitialBalance` | Establishes when the opening balance applies and supports a defined history boundary. | The date must be established for existing accounts and does not by itself prove subsequent transaction completeness. |
| Use `Account.CreatedAtUtc` as a boundary or fallback | Uses an existing per-account timestamp as a candidate start boundary. | UTC timestamp and date-only transaction alignment need a rule; transactions before creation are possible; creation time does not prove complete history. |
| Use the first available transaction date with an explicit opening-balance rule | Uses observed transaction history to identify a candidate start point. | The first transaction alone does not establish an opening balance or prove earlier history complete. |
| Use Account Balance Snapshots as a historical source | Captured values can stabilize recorded points and reduce dependence on replaying later transaction edits. | Requires a snapshot source and write process; does not backfill earlier history and introduces timing, gap, eligibility, and operational rules. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, and `AssetTrendImplementationPlan.md`.

### Affected Contracts

Supported historical start, completeness meaning, and unavailable-history semantics in `AssetTrendReadContract.md` and the eventual API contract.

### Affected Repository

Baseline initialization, historical transaction scan range, or snapshot access in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.

### Affected API

Range validation and the distinction between incomplete history and an ordinary empty series.

### Risk

An unverified baseline or incomplete transaction history can produce plausible-looking but incomplete points. A snapshot strategy expands the current Prototype boundary.

### Long-term Maintainability

Transaction reconstruction can change after corrections or deletions and relies on complete history. Snapshots can stabilize captured points but require ongoing operations and leave pre-snapshot history unresolved.

### Decision Owner

Pending / unassigned.

### Recommended Discussion Order

Agenda item 3, following the Tracking order. Discuss baseline date, earliest reliable period, and source strategy without ranking the listed options.

### Source Differences

The Proposal lists explicit `InitialBalance` date, `CreatedAtUtc`, first transaction date with opening-balance rule, and snapshots. The Read Contract discusses `InitialBalance`, history start, and snapshots but does not enumerate first-transaction-date as a separate candidate. The Impact Map groups the source choices as transaction reconstruction versus snapshots. These documents use different levels of detail; they do not establish one combined option set.

## Decision 4: Monthly Point Definition

### Current Situation

The Reports wireframe labels points by month, but the point cutoff and value meaning are unapproved. The Read Contract records monthly and daily granularity and several point semantics; the Checklist gives month-start, month-end, last transaction day, monthly average, and “Other.”  
**Sources:** `AssetTrendReadContract.md` — §§3, 4, 9; `AssetTrendDecisionFreezeChecklist.md` — §5; `AssetTrendRepositoryDesign.md` — §§1, 6; `AssetTrendRepositoryPrototypePlan.md` — §§2, 3, 6; `AssetTrendDecisionImpactMap.md` — Monthly Point Definition rows; `AssetTrendDecisionProposal.md` — Decision 4.

### Candidate Options

| Option | Pros | Cons |
|---|---|---|
| Month-start balance | Represents a consistent start-of-period boundary. | Needs a known balance immediately before the period and precise boundary treatment. |
| Month-end balance | Represents a consistent calendar-month closing point. | Needs exact inclusive/exclusive boundaries; a current partial month is not a completed month-end value. |
| Balance on the last transaction day | Ties the point to an observed transaction date. | May not equal the month-end balance when there are no later transactions; its label and chart meaning need to be explicit. |
| Monthly average | Represents an average over the period instead of a single cutoff. | Needs an averaging definition and finer-grained calculations; monthly movement aggregation may be insufficient. |
| Period closing balance with a defined cutoff | Can describe a close for a requested period once the cutoff is precise. | “Closing” is ambiguous until its relationship to month-end and transaction inclusion are defined. |
| Daily rather than monthly granularity | Provides finer-grained points. | Increases point volume and requires reliable daily history and daily cutoffs; differs from the month-labeled wireframe. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendImplementationPlan.md`, and `AssetTrendRepositoryPrototypeCodingTaskBreakdown.md`.

### Affected Contracts

Point meaning, period representation, range, cutoff, and partial-period rules in `AssetTrendReadContract.md` and the eventual API contract.

### Affected Repository

Query cutoff, movement ordering/grouping, and aggregation grain in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.

### Affected API

Range parameters, `points[].period` interpretation, response size, and monthly versus daily granularity.

### Risk

An imprecise cutoff can make values ambiguous or inconsistent between adjacent periods. A monthly average or daily series may require processing at a finer grain.

### Long-term Maintainability

A precise period definition stabilizes interpretation and test expectations. Finer-grained or averaged points create more detailed query and validation requirements.

### Decision Owner

Pending / unassigned.

### Recommended Discussion Order

Agenda item 4, following the Tracking order. Discuss granularity, point meaning, range, and partial periods as related questions; no point option is ranked.

### Source Differences

The Read Contract and Proposal include “period closing balance with a defined cutoff” and daily granularity. The Checklist places “Other” after four named point choices and does not name period-closing as a separate choice. The Impact Map names Month Start, Month End, and Period Closing, but does not list monthly average, last transaction day, or daily granularity in its matrix. This is a difference in listed detail, not an approved narrowing of options.

## Decision 5: Empty Month Handling

### Current Situation

A month without transactions can still have a known balance; zero must not represent an unknown baseline or incomplete history. The Read Contract additionally leaves the representation of an entirely empty series (`points = []` or `points = null`) open.  
**Sources:** `AssetTrendReadContract.md` — §4, §9; `AssetTrendDecisionFreezeChecklist.md` — §5; `AssetTrendRepositoryPrototypePlan.md` — §§6, 7; `AssetTrendDecisionProposal.md` — Decision 5.

### Candidate Options

| Option | Pros | Cons |
|---|---|---|
| Omit months without points | Avoids inventing a value when no qualifying point can be established. | Can create chart gaps and must distinguish a known unchanged balance from unknown/incomplete history. |
| Return zero | Produces a regular series with a numeric point for each requested month. | Can falsely represent unknown or incomplete history as zero assets; the source documents warn against that fallback. |
| Carry forward a previous known balance | Represents an unchanged balance when the prior value is known and history is complete. | Requires a known baseline and account eligibility-change rules; cannot resolve incomplete history. |
| Empty series as `points = []` | A non-null empty collection is straightforward for consumers. | Does not distinguish no eligible accounts, no data, or incomplete history. |
| Empty series as `points = null` | Could represent unavailable data if that meaning is defined separately. | Requires null handling and an explicit distinction from an ordinary empty series. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, `AssetTrendApplicationServiceDesign.md`, and `AssetTrendImplementationPlan.md`.

### Affected Contracts

Empty-month and empty-series semantics in `AssetTrendReadContract.md` and the eventual API response contract.

### Affected Repository

Point generation, omission, zero handling, and carry-forward behavior in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.

### Affected API

Whether an empty array, null, or a separately defined incomplete/unavailable outcome is returned.

### Risk

Consumers may treat missing knowledge as a real zero or stale value if empty, unknown, and incomplete states are conflated.

### Long-term Maintainability

The chosen behavior must remain aligned across repository output, application mapping, API response, and chart behavior as new empty and incomplete states are added.

### Decision Owner

Pending / unassigned.

### Recommended Discussion Order

Agenda item 5, following the Tracking order. Discuss empty months separately from an entirely empty series; this is not a ranking of behaviors.

### Source Differences

The Checklist lists three month-level choices (omit, zero, carry forward). The Read Contract adds `points = []` versus `points = null` for a wholly empty series. These address different levels of the response and are not interchangeable options.

## Decision 6: Reconciliation Rule

### Current Situation

`CurrentBalance` is current-state data, not a historical balance source. A valid comparison requires a matching as-of point and account scope. Tolerance and mismatch handling are unresolved.  
**Sources:** `AssetTrendDecisionFreezeChecklist.md` — §4; `AssetTrendRepositoryDesign.md` — §§3, 6, 8; `AssetTrendRepositoryPrototypePlan.md` — §7; `AssetTrendDecisionImpactMap.md` — Validation Strategy rows; `AssetTrendDecisionProposal.md` — Decision 6.

### Candidate Options

The sources describe separate policy dimensions rather than a single complete A/B set.

| Decision Dimension | Candidate Options | Pros | Cons |
|---|---|---|---|
| Comparison basis | Compare reconstructed values with `CurrentBalance` at a matching as-of point and account scope. | Enables a like-for-like feasibility check at that point. | Does not validate arbitrary historical points; unmatched scope or cutoff makes it inconclusive. |
| Tolerance | Exact equality; or an explicitly approved non-zero threshold. | Exact equality is unambiguous; a threshold defines how small differences are assessed. | Exact equality treats every difference as a mismatch; a non-zero threshold needs a value and rationale. |
| Mismatch handling | Report for investigation; suppress an affected result; or define another explicit handling rule. | Reporting preserves diagnostic information; suppression can avoid presenting a result that fails an approved rule. | Reporting alone does not say whether a result is publishable; suppression affects series completeness and needs API/UI handling. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendReadContract.md`, `AssetTrendRepositoryDesign.md`, `AssetTrendRepositoryPrototypePlan.md`, `AssetTrendApiContractDecision.md`, and `AssetTrendImplementationPlan.md`.

### Affected Contracts

Reconciliation, completeness, and any suppressed/unavailable-result semantics in `AssetTrendReadContract.md` and the eventual API contract.

### Affected Repository

Comparison cutoff, account matching, difference calculation, and validation reporting in `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`.

### Affected API

Affected only if discrepancy or incomplete-history handling changes the returned series; the current candidate response does not define reconciliation metadata.

### Risk

Unmatched cutoffs or scopes can produce misleading comparisons; an undefined tolerance or mismatch policy makes validation results non-reproducible.

### Long-term Maintainability

Corrections, deletions, and changes in history can create future differences. An explicit comparison basis and policy make those differences interpretable, but do not establish arbitrary historical truth.

### Decision Owner

Pending / unassigned.

### Recommended Discussion Order

Agenda item 6, following the Tracking order. Discuss comparison basis, tolerance, and mismatch handling as distinct dimensions; no policy bundle is ranked.

### Source Differences

The Checklist asks whether reconciliation is required and how discrepancies are handled (§4). The Prototype Plan says tolerance and mismatch outcome are Pending (§7). The Impact Map describes comparison with `CurrentBalance` as a validation strategy. The Proposal adds “suppress an affected result” as a candidate handling. These sources vary in detail; none records a selected policy.

## Decision 7: API Ownership

### Current Situation

The existing `GET /api/reports/monthly` represents a selected month. Asset Trend represents multiple periods and has no endpoint yet. The Checklist makes API ownership and response contract part of the pre-coding gate; the Impact Map dependency diagram places “API” after Prototype and Validation.  
**Sources:** `AssetTrendDecisionFreezeChecklist.md` — §6, §8; `AssetTrendDecisionFreezeTracking.md` — §§1, 4; `AssetTrendDecisionImpactMap.md` — API Boundary rows and Dependency Order; `AssetTrendDecisionProposal.md` — Decision 7.

### Candidate Options

| Option | Pros | Cons |
|---|---|---|
| Extend `GET /api/reports/monthly` with an `assetTrend` field | Monthly report and trend data could be obtained in one request. | Adds trend responsibility and response size to a selected-month endpoint; range, annual, or custom-period behavior may not fit naturally. |
| Add a separate Asset Trend endpoint | Gives trend data a focused API responsibility and allows its period range/lifecycle to evolve separately. | Adds an endpoint and separate frontend query/loading/error handling; separate requests may observe different data states unless consistency is defined. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendDecisionImpactMap.md`, `AssetTrendApiContractDecision.md`, `AssetTrendReadContract.md`, `AssetTrendApplicationServiceDesign.md`, and `AssetTrendImplementationPlan.md`. Under Option A, review existing Monthly Report contract documentation and consumer impacts.

### Affected Contracts

Endpoint ownership, request range, response shape, and empty/incomplete-history behavior in `AssetTrendApiContractDecision.md`, `AssetTrendReadContract.md`, and the selected API contract.

### Affected Repository

The trend query remains described by `AssetTrendRepositoryDesign.md` and `AssetTrendRepositoryPrototypePlan.md`; endpoint ownership alone does not settle calculation rules.

### Affected API

Option A changes the existing Monthly Report contract and consumers. Option B adds a separate route and loading/error lifecycle.

### Risk

The combined option couples a selected-month report with a multi-period trend. The separate option adds request and data-consistency considerations. Neither option alone guarantees a consistent database snapshot.

### Long-term Maintainability

The combined response can couple independent feature evolution; the separate route can evolve independently but adds another contract and frontend request lifecycle.

### Decision Owner

Pending / unassigned.

### Recommended Discussion Order

Agenda item 7, following the Tracking order. Discuss endpoint ownership and its timing relative to prototype coding; the timing difference between sources is recorded below, not resolved here.

### Source Differences

There is a material timing difference:

- The Checklist §8 includes API ownership and the API/response contract among items to approve before Repository Prototype Coding. Tracking §4 requires all blocking decisions and related contracts updated before the gate is Ready.
- The Impact Map Dependency Order shows Decision → Contract Update → Prototype → Validation → API → Frontend, which places API later in the sequence.
- The Proposal Decision 7 records the timing question as open.

The documents do not establish whether pre-prototype approval means API ownership only or the full request/response contract. This matrix does not reconcile the sequence.

## Decision 8: Privacy Behavior

### Current Situation

The Checklist asks whether to mask the trend amount, tooltip value, and chart labels or other values that reveal the amount. The Read Contract says the frontend should use `privacyDisplayStore` and the DTO should contain raw numeric data rather than masked display strings. The Impact Map has no Privacy Behavior row, while Tracking records Privacy Behavior as Pending.  
**Sources:** `AssetTrendDecisionFreezeChecklist.md` — §7; `AssetTrendReadContract.md` — §8; `AssetTrendDecisionFreezeTracking.md` — §1; `AssetTrendDecisionImpactMap.md` — Decision Area Impact Matrix; `AssetTrendDecisionProposal.md` — Decision 8.

### Candidate Options

The documents do not define bundled Option A/Option B packages. They identify three display elements, each with a per-element choice of masked or visible under Privacy Mode:

| Display Element | Candidate Behaviors | Pros | Cons |
|---|---|---|---|
| Trend amount | Mask; or show | Masking hides the primary numeric value; showing preserves its direct numeric detail. | Showing may expose the amount; masking can reduce visible numeric detail. |
| Tooltip value | Mask; or show | Masking prevents the tooltip from revealing a value hidden elsewhere; showing preserves tooltip detail. | Showing can reveal the amount even if the primary value is masked; masking limits tooltip detail. |
| Chart labels or other amount-revealing values | Mask; or show | Masking applies privacy behavior to additional visible numeric surfaces; showing preserves those labels. | An unmasked label can reveal a masked amount; masking requires consistent handling for each surface. |

### Affected Documents

`ADR-AssetTrendDecisionDraft.md`, `ADR-AssetTrendDecisionApprovalRecord.md`, `AssetTrendDecisionFreezeTracking.md`, `AssetTrendDecisionFreezeChecklist.md`, `AssetTrendReadContract.md`, `AssetTrendImplementationPlan.md`, and the UI behavior/feature-intent documentation for the final display rule. `AssetTrendDecisionImpactMap.md` has no privacy row in its current matrix.

### Affected Contracts

The privacy statement in `AssetTrendReadContract.md`; API documentation only if the raw-value boundary changes. Current documents do not propose pre-masked DTO strings.

### Affected Repository

No repository calculation change is identified for a display-only privacy decision.

### Affected API

Under the current Read Contract, the candidate response remains raw numeric data and masking occurs in the frontend. A change to that boundary would require separate contract documentation; no such change is selected.

### Risk

An amount may remain visible through a tooltip, chart label, or other display surface even if another surface is masked.

### Long-term Maintainability

The per-element policy must remain aligned with `privacyDisplayStore` as chart surfaces evolve. The current Impact Map does not track this decision's layer impacts.

### Decision Owner

Pending / unassigned.

### Recommended Discussion Order

Agenda item 8, following the Tracking order. Review each display element separately; the sequence does not imply that any element must be masked or shown.

### Source Differences

The Checklist §7 lists amount, tooltip, and chart labels and asks about frontend privacy behavior and raw API values. The Read Contract §8 states normal and masked display using `privacyDisplayStore`, but does not specify behavior per element. The Impact Map matrix omits Privacy Behavior, whereas Tracking §1 includes it as a Pending decision. This is a coverage difference, not an approved privacy rule.

## Coding Gate Status

The documents show no Ready state: the Approval Record is **Pending**, the Tracking table marks every decision **Pending / Blocked**, and the Checklist remains **Draft** with unchecked gate criteria. The ADR consequences state Repository Prototype Coding cannot start until decisions are approved and related contracts updated.

The API ownership timing difference identified under Decision 7 also remains unresolved. This matrix does not authorize or recommend starting Coding.
