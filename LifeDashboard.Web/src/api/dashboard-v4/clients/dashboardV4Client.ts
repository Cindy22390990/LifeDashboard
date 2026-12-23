import type { DashboardV4HomeDto } from '../dto/homeDto';
import type { DashboardSummaryDto } from '../dto/dashboardSummaryDto';
import type { MonthlyReportDto } from '../dto/monthlyReportDto';
import type { AccountBalanceTrendDto } from '../dto/accountBalanceTrendDto';
import type { BudgetRadarReadDto } from '../dto/budgetRadarReadDto';
import type {
  EnableLivingBudgetRequestDto,
  LivingBudgetReadDto,
} from '../dto/livingBudgetDto';
import type {
  CategoryLimitSuggestionsDto,
  CategoryLimitsReadDto,
  UpdateCategoryLimitsRequestDto,
} from '../dto/categoryLimitDto';
import type {
  CreateTransactionRequest,
  QuickCreateTransactionRequest,
  TransactionItemDto,
  TransactionListFilter,
  TransactionListResponseDto,
} from '../dto/transactionDto';
import type { MeAssetsDto } from '../dto/meAssetsDto';
import type { AccountsReadDto } from '../dto/accountsReadDto';
import type { CategoryReadItemDto } from '../dto/categoriesReadDto';
import type {
  FixedCommitmentReadDto,
  FixedCommitmentSummaryDto,
} from '../dto/fixedCommitmentsReadDto';
import type { GoalReadDto } from '../dto/goalsReadDto';
import type {
  CreateGoalRequestDto,
  GoalDepositRequestDto,
  GoalPurchaseRequestDto,
  UpdateGoalRequestDto,
} from '../dto/goalsMutationDto';
import type {
  CreateFixedCommitmentRequestDto,
  UpdateFixedCommitmentRequestDto,
} from '../dto/fixedCommitmentMutationDto';
import type {
  CategoryMutationResponseDto,
  CreateCategoryRequestDto,
  UpdateCategoryRequestDto,
} from '../dto/categoryMutationDto';
import type {
  AccountMutationResponseDto,
  CreateAccountRequestDto,
  UpdateAccountRequestDto,
} from '../dto/accountMutationDto';
import type {
  PreferenceDto,
  SetDefaultExpenseAccountRequestDto,
  SetDefaultExpenseCategoryRequestDto,
} from '../dto/preferenceDto';
import type { SettingDto } from '../dto/settingDto';

export type ReportRangeType = 'Week' | 'Month' | 'HalfYear' | 'Year';

export interface DashboardV4Client {
  getHome: () => Promise<DashboardV4HomeDto>;
  getDashboardSummary: () => Promise<DashboardSummaryDto>;
  getMonthlyReport: (year: number, month: number) => Promise<MonthlyReportDto>;
  getReportRange: (
    type: ReportRangeType,
    date: string,
  ) => Promise<MonthlyReportDto>;
  getAccountBalanceTrend: (
    type: ReportRangeType,
    date: string,
  ) => Promise<AccountBalanceTrendDto>;
  getBudgetRadar: (currentDate: string) => Promise<BudgetRadarReadDto>;
  getCategoryLimits: (currentDate: string) => Promise<CategoryLimitsReadDto>;
  getCategoryLimitSuggestions: (
    currentDate: string,
  ) => Promise<CategoryLimitSuggestionsDto>;
  getLivingBudget: (
    currentDate: string,
    periodDate: string,
  ) => Promise<LivingBudgetReadDto>;
  enableLivingBudget: (request: EnableLivingBudgetRequestDto) => Promise<void>;
  disableLivingBudget: () => Promise<void>;
  updateCategoryLimits: (
    request: UpdateCategoryLimitsRequestDto,
  ) => Promise<void>;
  getTransactions: (
    filter: TransactionListFilter,
  ) => Promise<TransactionListResponseDto>;
  getMeAssets: () => Promise<MeAssetsDto>;
  getAccounts: (includeDisabled?: boolean) => Promise<AccountsReadDto>;
  getAccountDetails: (id: string) => Promise<AccountMutationResponseDto>;
  createAccount: (
    request: CreateAccountRequestDto,
  ) => Promise<AccountMutationResponseDto>;
  updateAccount: (
    id: string,
    request: UpdateAccountRequestDto,
  ) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  restoreAccount: (id: string) => Promise<void>;
  getSetting: () => Promise<SettingDto>;
  createSetting: (request: SettingDto) => Promise<void>;
  updateSetting: (request: SettingDto) => Promise<void>;
  getPreference: () => Promise<PreferenceDto>;
  setDefaultExpenseAccount: (
    request: SetDefaultExpenseAccountRequestDto,
  ) => Promise<PreferenceDto>;
  setDefaultExpenseCategory: (
    request: SetDefaultExpenseCategoryRequestDto,
  ) => Promise<PreferenceDto>;
  getCategories: () => Promise<CategoryReadItemDto[]>;
  getGoals: () => Promise<GoalReadDto[]>;
  createGoal: (request: CreateGoalRequestDto) => Promise<GoalReadDto>;
  updateGoal: (id: number, request: UpdateGoalRequestDto) => Promise<void>;
  deleteGoal: (id: number) => Promise<void>;
  depositGoal: (id: number, request: GoalDepositRequestDto) => Promise<GoalReadDto>;
  purchaseGoal: (id: number, request: GoalPurchaseRequestDto) => Promise<GoalReadDto>;
  getFixedCommitments: () => Promise<FixedCommitmentReadDto[]>;
  getFixedCommitmentSummary: (month: string) => Promise<FixedCommitmentSummaryDto>;
  createFixedCommitment: (
    request: CreateFixedCommitmentRequestDto,
  ) => Promise<FixedCommitmentReadDto>;
  updateFixedCommitment: (
    id: string,
    request: UpdateFixedCommitmentRequestDto,
  ) => Promise<void>;
  deleteFixedCommitment: (id: string) => Promise<void>;
  payFixedCommitment: (id: string, paymentDate: string) => Promise<void>;
  undoFixedCommitmentPayment: (id: string, month: string) => Promise<void>;
  createCategory: (
    request: CreateCategoryRequestDto,
  ) => Promise<CategoryMutationResponseDto>;
  updateCategory: (
    id: string,
    request: UpdateCategoryRequestDto,
  ) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  createTransaction: (
    request: CreateTransactionRequest,
  ) => Promise<TransactionItemDto>;
  deleteTransaction: (id: string) => Promise<void>;
  quickCreate: (
    request: QuickCreateTransactionRequest,
  ) => Promise<TransactionListResponseDto['items'][number]>;
}
