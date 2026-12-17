# Reports Feature

## Purpose

The Reports feature presents period-based income and expense summaries, daily spending, category breakdowns, and Account Balance Trend. Account Balance Trend represents account balances only; it is not Net Worth.

## Folder Structure

```text
reports/
├── ReportsPage.tsx
├── ReportsPage.css
├── README.md
├── components/
│   ├── AccountBalanceTrendCard.tsx
│   ├── CategoryBreakdownCard.tsx
│   ├── CategoryPercentageCard.tsx
│   ├── DailyExpenseTrendCard.tsx
│   ├── IncomeExpenseSummaryCard.tsx
│   ├── ReportRangeSelector.tsx
│   └── ReportsState.css
├── constants/
│   └── reportPeriods.ts
├── hooks/
│   ├── useAccountBalanceTrendQuery.ts
│   └── useDashboardReportRangeQuery.ts
├── mappers/
│   └── reportMappers.ts
├── types/
│   └── reportViewModels.ts
└── utils/
    ├── reportCalculations.ts
    ├── reportCsv.ts
    └── reportFormatters.ts
```

Tests live beside the relevant feature module: page tests in this folder and component, hook, mapper, and utility tests alongside their subject.

## Component Tree

```text
ReportsPage
├── ReportRangeSelector
├── IncomeExpenseSummaryCard
├── DailyExpenseTrendCard
├── CategoryPercentageCard
├── AccountBalanceTrendCard
└── CategoryBreakdownCard
```

## Data Flow

```text
ReportsPage
├── useDashboardReportRangeQuery ──> dashboardV4Client.getReportRange
├── useAccountBalanceTrendQuery ───> dashboardV4Client.getAccountBalanceTrend
├── reportMappers ──> reportCalculations / reportFormatters
├── reportCalculations / reportFormatters / reportCsv
└── render-ready view models ──> feature components
```

## Responsibilities

- **ReportsPage** owns local date/range state, hook calls, event handlers, loading/error handling, mapper invocation, and component composition.
- **Hooks** own the React Query reads for the selected range/date and preserve the existing query keys, request parameters, and API client calls.
- **Components** render props and invoke only passed-in callbacks; they do not import feature hooks, API clients, mappers, or formatting/calculation utilities.
- **Mappers** contain pure DTO-to-view-model transformations for summary, daily expenses, category presentation, and Account Balance Trend chart points.
- **Utils** contain report-only pure calculations/formatters and CSV serialization. `downloadReportCsv` is the isolated browser side effect.
- **Constants** define the report range values and labels.
- **Types** define shared render-model contracts between the page, mappers, and components.
- **CSS** stays beside each component; `ReportsPage.css` handles page layout, while `ReportsState.css` supplies shared loading/empty/error state styling.

## CSV Export Flow

`ReportsPage` handles the export event, passes the report and sorted categories to `buildMonthlyReportCsv`, formats the filename through `formatReportCsvFilename`, then sends the content and filename to `downloadReportCsv`.

## Account Balance Trend Flow

`useAccountBalanceTrendQuery` fetches the range/date-specific DTO. `ReportsPage` maps the DTO into chart-ready view data and passes it to `AccountBalanceTrendCard`, along with a formatting callback for Recharts axes and tooltips. The chart and point labels remain Account Balance Trend, not Net Worth.

## Dependency Rules

- `ReportsPage` composes hooks, mappers, utilities, constants, and components.
- Feature hooks call the existing API client and query-key infrastructure.
- Mappers may depend on DTO types and report utilities; they must not import React or hooks.
- Utilities must remain pure except for the isolated CSV download function; they must not import React, hooks, or API clients.
- Components may depend on shared presentation primitives and feature view-model types only. They must not import page components, other feature components, hooks, API clients, mappers, or report utilities.
- Range values and labels are centralized in `constants/reportPeriods.ts`.
- No feature component is imported from another Dashboard V4 feature.
