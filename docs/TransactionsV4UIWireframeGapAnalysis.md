# Transactions V4 UI Wireframe Gap Analysis

## Target Wireframe Structure

Header
├── menu
├── title
└── date

Toolbar
├── search
├── month selector
├── add button (present in Feature Intent)
└── filter row
    ├── all / expense / income
    ├── account selector
    └── calendar control

Summary
├── monthly income card
├── monthly expense card
└── net card

Transaction List
├── date group
├── daily net amount
└── transaction rows

Load More
├── page indicator
└── load-more button

For this read-only task, `+ 新增交易` is not implemented as mutation; it may remain absent.

## 1. Page DOM Hierarchy

Current hierarchy:

```text
main.transactions-page
  TransactionsHeader
    div.transactions-header__top
      button menu
      div title
      span date
  TransactionToolbar
    search-row
      SearchBar
      month
    filters row
      type filters
      account select
      calendar button
  TransactionSummaryCards
  TransactionList
  LoadMoreBar
```

Gap table:

| Area | Current | Target | Required Change |
|---|---|---|---|
| Header root | matches header + title/date | menu/title/date in one row | keep |
| Header title stack | removed eyebrow/extra text | title only | matches after latest CSS/DOM cleanup |
| Page wrapper | `.transactions-page` with generic card spacing | wide central page with toolbar/list hierarchy | CSS width/gap adjustment |
| Toolbar structure | search/month then filter row | exact two-row structure | already close |
| Summary placement | separate summary container | summary directly after toolbar | matches |
| List placement | separate list container | date groups immediately after summary | matches |
| Load More | separate component below list | dedicated load-more row | matches |

## 2. Header Gap

Target:

- menu icon at left
- title in center-left
- date at right
- optional profile `(C)` at far right

Current:

- menu button at left
- title in middle column
- date at right
- no profile `(C)` in the header

Classification:

- **Matches:** menu, title, date
- **Missing:** profile/avatar affordance
- **Wrong responsibility:** menu button is visual only and does not open navigation
- **CSS adjustment:** align title and date vertically as in the wireframe

Recommended change:

- add a profile/avatar element only if a shared authenticated user avatar already exists
- do not add navigation/business behavior
- keep menu button visual-only until a menu contract is defined

## 3. Toolbar Gap

Wireframe:

- search + month selector on first row
- filter chips + account selector + calendar on second row

Current:

- first row: search + month
- second row: type filter + account select + calendar

Classification:

- **Matches:** core toolbar structure
- **Wrong responsibility:** month state is local React state; future API uses selectedMonth/Query
- **Wrong responsibility:** account currently stores display name, future API needs account ID
- **Missing:** create button intentionally omitted for read-only task
- **CSS adjustment:** first-row search should dominate width; month controls should stay compact

Required change:

- keep the two-row DOM
- preserve local filter state
- do not add create/mutation UI
- future account options should expose ID while displaying name

## 4. Summary Cards Gap

Wireframe:

- 3 equal cards
- income
- expense
- net

Current:

- 3 cards
- income, expense, net
- equal CSS grid
- privacy masking

Classification:

- **Matches:** structure and labels
- **Matches:** ViewModel prop boundary
- **CSS adjustment:** card height/spacing and typography
- **Wrong responsibility risk:** values must come from mapper/ViewModel, not component calculation

Recommended change:

- keep `TransactionSummaryViewModel`
- keep cards purely presentational
- match border/radius/spacing closer to the wireframe
- do not calculate net in the component

## 5. Transaction List Gap

Wireframe:

- date group block
- date label left
- daily net right
- rows with icon, description/category/account and amount

Current:

- date group block
- date label
- mapped daily net
- transaction item with icon/title/category/account/amount

Classification:

- **Matches:** overall structure
- **CSS adjustment:** date header/background/spacing
- **CSS adjustment:** transaction row separator, icon size and amount alignment
- **Wrong responsibility risk:** none; grouping and net are in mapper

Recommended change:

- keep ViewModel grouping
- increase date group separation
- make each date header clearly prominent
- align amount right
- align account/category subtitle under title

## 6. Load More Gap

Wireframe:

- centered text with page indicator
- load-more button

Current:

- centered text
- load-more button
- visible/total count

Classification:

- **Matches:** structure
- **CSS adjustment:** spacing and button width
- **Wrong responsibility risk:** visibleCount is local mock pagination, future API should use page/pageSize

## 7. Components That Need DOM/CSS Change

Likely changes:

- `TransactionsHeader`
  - add profile slot only if shared user data is available
  - remove eyebrow text
- `TransactionToolbar`
  - make search occupy first row width
  - keep month control compact
  - keep second row filters/account/calendar
- `TransactionSummaryCards`
  - equal card heights
  - consistent inner spacing
- `TransactionDateGroup`
  - stronger date header separation
- `TransactionItem`
  - improve icon/title/meta/amount grid
- `LoadMoreBar`
  - center indicator/button
- `TransactionsPage.css`
  - define page max width
  - stabilize toolbar rows
  - adjust responsive breakpoints

## 8. Old Residue

Still not wireframe-aligned:

- no profile `(C)` avatar in header
- no explicit filter row label or calendar icon styling
- no actual month `YYYY年M月` exact spacing review
- no API loading/empty/error layout
- no real page indicator semantics

Not old residue:

- no create transaction button
- no bottom navigation
- no transaction form
- no mutation state

## 9. Read Slice Risk Assessment

Presentation-only risks:

- CSS spacing and alignment
- date/header text
- profile/avatar absence
- icon/calendar visual details
- load-more visual state

Read-slice boundary risks:

- account filter currently stores display name instead of account ID
- month state is local and must map to year/month query
- load-more state is local and must map to page/pageSize
- mock adapter should be replaced, not component layout

## 10. Recommended Implementation Order

1. Adjust header DOM/CSS to menu/title/date.
2. Keep search/month in row 1.
3. Keep filters/account/calendar in row 2.
4. Add profile/avatar only if no architecture change is required.
5. Tune summary card grid/spacing.
6. Strengthen date-group header and item row CSS.
7. Center load-more section.
8. Validate desktop/mobile.

No API, DTO, ViewModel or governance change is required for this UI alignment.
