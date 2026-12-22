import type { TransactionListFilter } from './dashboard-v4/dto/transactionDto';
import type { ReportRangeType } from './dashboard-v4/clients/dashboardV4Client';

const accountsKey = ['accounts'] as const;
const accountDetailsKey = (id: string) =>
  ['accounts', 'edit-details', id] as const;

export const dashboardV4Keys = {
  all: ['v4'] as const,
  home: () => [...dashboardV4Keys.all, 'home'] as const,
  dashboard: {
    summary: () => [...dashboardV4Keys.all, 'dashboard', 'summary'] as const,
  },
  reports: {
    monthly: (year: number, month: number) =>
      [...dashboardV4Keys.all, 'reports', 'monthly', { year, month }] as const,
    range: (type: ReportRangeType, date: string) =>
      [...dashboardV4Keys.all, 'reports', 'range', { type, date }] as const,
    accountBalanceTrend: (type: ReportRangeType, date: string) =>
      [...dashboardV4Keys.all, 'reports', 'account-balance-trend', { type, date }] as const,
  },
  transactions: {
    all: () => ['transactions'] as const,
    list: (filter: TransactionListFilter) => ['transactions', 'list', filter] as const,
    detail: (id: string) => ['transactions', 'detail', id] as const,
  },
  me: {
    assets: () => ['me', 'assets'] as const,
  },
  accounts: {
    all: (includeDisabled = false) =>
      includeDisabled
        ? [...accountsKey, { includeDisabled: true }] as const
        : accountsKey,
    detail: accountDetailsKey,
    editDetails: accountDetailsKey,
  },
  preferences: {
    all: () => [...dashboardV4Keys.all, 'preferences'] as const,
  },
  categories: {
    all: () => ['categories'] as const,
  },
  fixedCommitments: {
    all: () => ['fixed-commitments'] as const,
    summary: (month: string) =>
      [...dashboardV4Keys.fixedCommitments.all(), 'summary', month] as const,
  },
  budget: {
    radarAll: () => ['budgets', 'radar'] as const,
    radar: (currentDate: string) =>
      [...dashboardV4Keys.budget.radarAll(), { currentDate }] as const,
  },
  plan: {
    budget: (year?: number, month?: number) =>
      ['budgets', 'current', { year, month }] as const,
    goals: () => ['goals', 'summary'] as const,
  },
};
