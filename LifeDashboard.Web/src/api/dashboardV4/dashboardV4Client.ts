import http from '../../infrastructure/api/http';
import { toApiError } from './apiError';
import type { DashboardV4Client } from '../dashboard-v4/clients/dashboardV4Client';
import type { DashboardV4HomeDto } from '../dashboard-v4/dto/homeDto';
import type { MeAssetsDto } from '../dashboard-v4/dto/meAssetsDto';
import type { AccountsReadDto } from '../dashboard-v4/dto/accountsReadDto';
import type { CategoryReadItemDto } from '../dashboard-v4/dto/categoriesReadDto';
import type {
  CreateCategoryRequestDto,
  UpdateCategoryRequestDto,
} from '../dashboard-v4/dto/categoryMutationDto';
import type {
  AccountMutationResponseDto,
  CreateAccountRequestDto,
  UpdateAccountRequestDto,
} from '../dashboard-v4/dto/accountMutationDto';
import type {
  CreateTransactionRequest,
  QuickCreateTransactionRequest,
  TransactionItemDto,
  TransactionListFilter,
  TransactionListResponseDto,
} from '../dashboard-v4/dto/transactionDto';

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

  getTransactions: (filter: TransactionListFilter) =>
    request(() =>
      http.get<TransactionListResponseDto>('/transactions', {
        params: filter,
      }),
    ),

  getMeAssets: () =>
    request(() => http.get<MeAssetsDto>('/me/assets')),

  getAccounts: () =>
    request(() => http.get<AccountsReadDto>('/accounts')),

  getAccountDetails: (id: string) =>
    request(async () => {
      const accounts = await http.get<AccountMutationResponseDto[]>('/Account');
      const account = accounts.find((item) => item.id === id);
      if (!account) throw new Error('找不到此帳戶，請重新載入帳戶清單。');
      return account;
    }),

  createAccount: (body: CreateAccountRequestDto) =>
    request(() =>
      http.post<AccountMutationResponseDto>('/Account', body),
    ),

  updateAccount: (id: string, body: UpdateAccountRequestDto) =>
    request(() => http.put<void>(`/Account/${id}`, body)),

  getCategories: () =>
    request(() => http.get<CategoryReadItemDto[]>('/categories')),

  createCategory: (body: CreateCategoryRequestDto) =>
    request(() =>
      http.post<CategoryReadItemDto>('/categories', body),
    ),

  updateCategory: (id: string, body: UpdateCategoryRequestDto) =>
    request(() => http.put<void>(`/categories/${id}`, body)),

  deleteCategory: (id: string) =>
    request(() => http.delete<void>(`/categories/${id}`)),

  createTransaction: (body: CreateTransactionRequest) =>
    request(() => http.post<TransactionItemDto>('/transactions', body)),

  quickCreate: (body: QuickCreateTransactionRequest) =>
    request(() =>
      http.post<TransactionListResponseDto['items'][number]>(
        '/transactions/quick',
        body,
      ),
    ),
};
