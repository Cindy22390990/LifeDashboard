import http from '../../infrastructure/api/http';
import { toApiError } from './apiError';
import type {
  DashboardV4Client,
  ReportRangeType,
} from '../dashboard-v4/clients/dashboardV4Client';
import type { DashboardV4HomeDto } from '../dashboard-v4/dto/homeDto';
import type { DashboardSummaryDto } from '../dashboard-v4/dto/dashboardSummaryDto';
import type { MonthlyReportDto } from '../dashboard-v4/dto/monthlyReportDto';
import type { AccountBalanceTrendDto } from '../dashboard-v4/dto/accountBalanceTrendDto';
import type { BudgetRadarReadDto } from '../dashboard-v4/dto/budgetRadarReadDto';
import type {
  EnableLivingBudgetRequestDto,
  LivingBudgetReadDto,
} from '../dashboard-v4/dto/livingBudgetDto';
import type {
  CategoryLimitSuggestionsDto,
  CategoryLimitsReadDto,
  UpdateCategoryLimitsRequestDto,
} from '../dashboard-v4/dto/categoryLimitDto';
import type { MeAssetsDto } from '../dashboard-v4/dto/meAssetsDto';
import type { AccountsReadDto } from '../dashboard-v4/dto/accountsReadDto';
import type { CategoryReadItemDto } from '../dashboard-v4/dto/categoriesReadDto';
import type {
  FixedCommitmentReadDto,
  FixedCommitmentSummaryDto,
} from '../dashboard-v4/dto/fixedCommitmentsReadDto';
import type { GoalReadDto } from '../dashboard-v4/dto/goalsReadDto';
import type {
  CreateGoalRequestDto,
  GoalDepositRequestDto,
  GoalPurchaseRequestDto,
  UpdateGoalRequestDto,
} from '../dashboard-v4/dto/goalsMutationDto';
import type {
  CreateFixedCommitmentRequestDto,
  UpdateFixedCommitmentRequestDto,
} from '../dashboard-v4/dto/fixedCommitmentMutationDto';
import type {
  CategoryMutationResponseDto,
  CreateCategoryRequestDto,
  UpdateCategoryRequestDto,
} from '../dashboard-v4/dto/categoryMutationDto';
import type {
  AccountMutationResponseDto,
  CreateAccountRequestDto,
  UpdateAccountRequestDto,
} from '../dashboard-v4/dto/accountMutationDto';
import type {
  PreferenceDto,
  SetDefaultExpenseAccountRequestDto,
  SetDefaultExpenseCategoryRequestDto,
} from '../dashboard-v4/dto/preferenceDto';
import type {
  CreateTransactionRequest,
  QuickCreateTransactionRequest,
  TransactionItemDto,
  TransactionListFilter,
  TransactionListResponseDto,
} from '../dashboard-v4/dto/transactionDto';
import type { SettingDto } from '../dashboard-v4/dto/settingDto';

async function request<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw toApiError(error);
  }
}

export const dashboardV4Client: DashboardV4Client = {
  getHome: () =>
    request(() => http.get<DashboardV4HomeDto>('/dashboard/v4/home')),

  getDashboardSummary: () =>
    request(() => http.get<DashboardSummaryDto>('/dashboard/summary')),

  getMonthlyReport: (year: number, month: number) =>
    request(() =>
      http.get<MonthlyReportDto>('/reports/monthly', {
        params: { year, month },
      }),
    ),

  getReportRange: (type: ReportRangeType, date: string) =>
    request(() =>
      http.get<MonthlyReportDto>('/reports/range', {
        params: { type, date },
      }),
    ),

  getAccountBalanceTrend: (type: ReportRangeType, date: string) =>
    request(() =>
      http.get<AccountBalanceTrendDto>('/reports/account-balance-trend', {
        params: { type, date },
      }),
    ),

  getCategoryLimits: (currentDate: string) =>
    request(() =>
      http.get<CategoryLimitsReadDto>('/budget/category-limits', {
        params: { currentDate },
      }),
    ),

  getCategoryLimitSuggestions: (currentDate: string) =>
    request(() =>
      http.get<CategoryLimitSuggestionsDto>(
        '/budget/category-limits/suggestions',
        { params: { currentDate } },
      ),
    ),

  getLivingBudget: (currentDate: string, periodDate: string) =>
    request(() =>
      http.get<LivingBudgetReadDto>('/budget/living', {
        params: { currentDate, periodDate },
      }),
    ),

  enableLivingBudget: (body: EnableLivingBudgetRequestDto) =>
    request(() => http.put<void>('/budget/living', body)),

  disableLivingBudget: () =>
    request(() => http.delete<void>('/budget/living')),

  updateCategoryLimits: (body: UpdateCategoryLimitsRequestDto) =>
    request(() => http.put<void>('/budget/category-limits', body)),

  getBudgetRadar: (currentDate: string) =>
    request(() =>
      http.get<BudgetRadarReadDto>('/budget/radar', {
        params: { currentDate },
      }),
    ),

  getTransactions: (filter: TransactionListFilter) =>
    request(() =>
      http.get<TransactionListResponseDto>('/transactions', {
        params: filter,
      }),
    ),

  getMeAssets: () =>
    request(() => http.get<MeAssetsDto>('/me/assets')),

  getAccounts: (includeDisabled = false) =>
    request(() =>
      includeDisabled
        ? http.get<AccountsReadDto>('/accounts', {
            params: { includeDisabled: true },
          })
        : http.get<AccountsReadDto>('/accounts'),
    ),

  getAccountDetails: (id: string) =>
    request(() => http.get<AccountMutationResponseDto>(`/accounts/${id}`)),

  createAccount: (body: CreateAccountRequestDto) =>
    request(() =>
      http.post<AccountMutationResponseDto>('/accounts', body),
    ),

  updateAccount: (id: string, body: UpdateAccountRequestDto) =>
    request(() => http.put<void>(`/accounts/${id}`, body)),

  deleteAccount: (id: string) =>
    request(() => http.delete<void>(`/accounts/${id}`)),

  restoreAccount: (id: string) =>
    request(() => http.put<void>(`/accounts/${id}/restore`)),

  getSetting: () => request(() => http.get<SettingDto>('/Setting')),

  createSetting: (body) => request(() => http.post<void>('/Setting', body)),

  updateSetting: (body) => request(() => http.put<void>('/Setting', body)),

  getPreference: () =>
    request(() => http.get<PreferenceDto>('/preferences')),

  setDefaultExpenseAccount: (body: SetDefaultExpenseAccountRequestDto) =>
    request(() =>
      http.put<PreferenceDto>(
        '/preferences/default-expense-account',
        body,
      ),
    ),

  setDefaultExpenseCategory: (body: SetDefaultExpenseCategoryRequestDto) =>
    request(() =>
      http.put<PreferenceDto>(
        '/preferences/default-expense-category',
        body,
      ),
    ),

  getCategories: () =>
    request(() => http.get<CategoryReadItemDto[]>('/categories')),

  getGoals: () =>
    request(() => http.get<GoalReadDto[]>('/goals')),

  createGoal: (body: CreateGoalRequestDto) =>
    request(() => http.post<GoalReadDto>('/goals', body)),

  updateGoal: (id: number, body: UpdateGoalRequestDto) =>
    request(() => http.put<void>(`/goals/${id}`, body)),

  deleteGoal: (id: number) =>
    request(() => http.delete<void>(`/goals/${id}`)),

  depositGoal: (id: number, body: GoalDepositRequestDto) =>
    request(() => http.post<GoalReadDto>(`/goals/${id}/deposit`, body)),

  purchaseGoal: (id: number, body: GoalPurchaseRequestDto) =>
    request(() => http.post<GoalReadDto>(`/goals/${id}/purchase`, body)),

  getFixedCommitments: () =>
    request(() => http.get<FixedCommitmentReadDto[]>('/fixed-commitments')),

  getFixedCommitmentSummary: (month) =>
    request(() =>
      http.get<FixedCommitmentSummaryDto>('/fixed-commitments/summary', {
        params: { month },
      }),
    ),

  createFixedCommitment: (body: CreateFixedCommitmentRequestDto) =>
    request(() =>
      http.post<FixedCommitmentReadDto>('/fixed-commitments', body),
    ),

  updateFixedCommitment: (id: string, body: UpdateFixedCommitmentRequestDto) =>
    request(() => http.put<void>(`/fixed-commitments/${id}`, body)),

  deleteFixedCommitment: (id: string) =>
    request(() => http.delete<void>(`/fixed-commitments/${id}`)),

  payFixedCommitment: (id: string, paymentDate: string) =>
    request(() =>
      http.post<void>(`/fixed-commitments/${id}/payments`, { paymentDate }),
    ),

  undoFixedCommitmentPayment: (id: string, month: string) =>
    request(() =>
      http.delete<void>(`/fixed-commitments/${id}/payments/${month}`),
    ),

  createCategory: (body: CreateCategoryRequestDto) =>
    request(() =>
      http.post<CategoryMutationResponseDto>('/categories', body),
    ),

  updateCategory: (id: string, body: UpdateCategoryRequestDto) =>
    request(() => http.put<void>(`/categories/${id}`, body)),

  deleteCategory: (id: string) =>
    request(() => http.delete<void>(`/categories/${id}`)),

  createTransaction: (body: CreateTransactionRequest) =>
    request(() => http.post<TransactionItemDto>('/transactions', body)),

  deleteTransaction: (id: string) =>
    request(() => http.delete<void>(`/transactions/${id}`)),

  quickCreate: (body: QuickCreateTransactionRequest) =>
    request(() =>
      http.post<TransactionListResponseDto['items'][number]>(
        '/transactions/quick',
        body,
      ),
    ),
};
