import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type {
  CreateTransactionRequest,
  TransactionItemDto,
} from '../../api/dashboard-v4/dto/transactionDto';
import { useOnboardingStore } from '../../application/stores/onboardingStore';
import {
  ApiError,
  CATEGORY_INITIALIZATION_FAILED,
  CATEGORY_INITIALIZATION_PENDING,
} from '../../api/dashboardV4/apiError';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';

export function ensureCategoryInitializationAllowsMutation(): void {
  const onboarding = useOnboardingStore.getState();

  if (onboarding.isLoading || onboarding.status === null) {
    throw new ApiError({
      status: 409,
      type: 'https://api.lifedashboard/errors/category-initialization-pending',
      title: 'Category Initialization Pending',
      detail: '分類初始化尚未完成，請稍後再試。',
      code: CATEGORY_INITIALIZATION_PENDING,
    });
  }

  if (onboarding.status === 'InProgress') {
    throw new ApiError({
      status: 409,
      type: 'https://api.lifedashboard/errors/category-initialization-pending',
      title: 'Category Initialization Pending',
      detail: '分類初始化正在進行中，請稍後再試。',
      code: CATEGORY_INITIALIZATION_PENDING,
    });
  }

  if (onboarding.status === 'RetryableFailure') {
    throw new ApiError({
      status: 409,
      type: 'https://api.lifedashboard/errors/category-initialization-failed',
      title: 'Category Initialization Failed',
      detail: '分類初始化失敗，請先完成初始化重試。',
      code: CATEGORY_INITIALIZATION_FAILED,
    });
  }
}

export async function createTransactionMutationFn(
  request: CreateTransactionRequest,
): Promise<TransactionItemDto> {
  ensureCategoryInitializationAllowsMutation();
  return dashboardV4Client.createTransaction(request);
}

/**
 * 完整新增交易（POST /api/transactions）：Expense、Income、Transfer。
 *
 * 成功後 invalidate 交易列表（infinite query 會重新取得）、首頁、帳戶與資產；
 * 不手動改寫 cache。不處理 UI，錯誤（ApiError）由呼叫端顯示。
 */
export function useCreateTransactionMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    TransactionItemDto,
    ApiError,
    CreateTransactionRequest
  >({
    mutationFn: createTransactionMutationFn,
    onSuccess: () => invalidateAfterTransactionWrite(queryClient),
  });
}
