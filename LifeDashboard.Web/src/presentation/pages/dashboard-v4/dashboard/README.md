# Dashboard V4 Dashboard Feature

## Purpose

The Dashboard feature composes the Dashboard V4 overview from query data and
presentational components. The page owns data access and prepares display-ready
view data; components render their props.

## Component Tree

```text
DashboardPage
├── DashboardHero
├── DashboardSummaryCards
├── DashboardQuickActions
├── DashboardRecentTransactions
├── DashboardInsights
├── DashboardAccountsPreview
├── DashboardGoalsPreview
└── DashboardBudgetPreview
```

## Data Flow

```text
API
 ↓
Query Hooks
 ↓
DashboardPage
 ↓
View Data Preparation
 ↓
Dashboard Components
```

## Dependency Rules

Allowed:

- DashboardPage → query hooks
- DashboardPage → shared mappers
- DashboardPage → feature utils
- DashboardPage → Dashboard components
- Dashboard components → presentation primitives such as router `Link`

Forbidden:

- Component → Hook
- Component → API
- Component → Mapper
- Component → another Feature's component

Shared hooks, API clients, DTOs, mappers, and formatters remain in their
existing shared locations.

Dashboard page layout and responsive grid rules live in `DashboardPage.css`.
Dashboard component styles live beside their components; shared section,
loading, row, and progress styles live in `components/DashboardShared.css`.
