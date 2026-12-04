import type { DashboardV4HomeDto } from '../dto/homeDto';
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
  CreateCategoryRequestDto,
  UpdateCategoryRequestDto,
} from '../dto/categoryMutationDto';
import type {
  AccountMutationResponseDto,
  CreateAccountRequestDto,
  UpdateAccountRequestDto,
} from '../dto/accountMutationDto';

export interface DashboardV4Client {
  getHome: () => Promise<DashboardV4HomeDto>;
  getTransactions: (
    filter: TransactionListFilter,
  ) => Promise<TransactionListResponseDto>;
  getMeAssets: () => Promise<MeAssetsDto>;
  getAccounts: () => Promise<AccountsReadDto>;
  getAccountDetails: (id: string) => Promise<AccountMutationResponseDto>;
  createAccount: (
    request: CreateAccountRequestDto,
  ) => Promise<AccountMutationResponseDto>;
  updateAccount: (
    id: string,
    request: UpdateAccountRequestDto,
  ) => Promise<void>;
  getCategories: () => Promise<CategoryReadItemDto[]>;
  createCategory: (
    request: CreateCategoryRequestDto,
  ) => Promise<CategoryReadItemDto>;
  updateCategory: (
    id: string,
    request: UpdateCategoryRequestDto,
  ) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  createTransaction: (
    request: CreateTransactionRequest,
  ) => Promise<TransactionItemDto>;
  quickCreate: (
    request: QuickCreateTransactionRequest,
  ) => Promise<TransactionListResponseDto['items'][number]>;
}
