import { useEffect, useState, type FormEvent } from 'react';
import {
  CATEGORY_INITIALIZATION_FAILED,
  CATEGORY_INITIALIZATION_PENDING,
  type ApiError,
} from '../../../../api/dashboardV4/apiError';
import type {
  CreateTransactionRequest,
  CreateTransactionType,
} from '../../../../api/dashboard-v4/dto/transactionDto';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useCategoriesReadQuery } from '../../../../hooks/dashboardV4/useCategoriesReadQuery';
import { usePreferenceQuery } from '../../../../hooks/dashboardV4/usePreferenceQuery';
import { useCreateTransactionMutation } from '../../../../hooks/dashboardV4/useCreateTransactionMutation';
import { useOnboardingStore } from '../../../../application/stores/onboardingStore';
import './TransactionBottomSheet.css';

interface TransactionBottomSheetProps {
  onClose: () => void;
  onCreated?: () => void;
  defaultType?: CreateTransactionType;
  /** yyyy-MM-dd; defaults to today. */
  defaultDate?: string;
}

const TYPE_OPTIONS: ReadonlyArray<{
  value: CreateTransactionType;
  label: string;
}> = [
  { value: 'Expense', label: '支出' },
  { value: 'Income', label: '收入' },
  { value: 'Transfer', label: '轉帳' },
];

const FIELD_ERROR_MESSAGES: Record<string, string> = {
  AccountId: '帳戶無法使用（系統帳戶不可記帳）。',
  ToAccountId: '轉入帳戶無法使用（需不同於來源，且不可為系統帳戶）。',
  CategoryId: '分類不正確（支出必須選擇分類，轉帳不可選分類）。',
  Amount: '金額必須大於 0。',
  TransactionDate: '日期必填，且不可為未來日期。',
  TransactionType: '不支援的交易類型。',
};

// 使用者本地日期（不可用 toISOString，UTC+8 凌晨會變成前一天）。
function getLocalDateString(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCreateErrorMessage(error: ApiError): string {
  if (error.type.endsWith('/insufficient-balance')) {
    return '帳戶餘額不足。';
  }

  if (error.status === 404) {
    return '找不到帳戶或分類，可能已被刪除，請重新選擇。';
  }

  if (error.status === 409) {
    return '資料已被其他操作更新，請稍後再試。';
  }

  if (error.status === 400 && error.errors) {
    const messages = Object.keys(error.errors).map(
      (field) => FIELD_ERROR_MESSAGES[field] ?? '輸入內容有誤。',
    );
    return Array.from(new Set(messages)).join(' ');
  }

  return error.status === undefined
    ? error.detail
    : '無法新增交易，請稍後再試。';
}

export function TransactionBottomSheet({
  onClose,
  onCreated,
  defaultType = 'Expense',
  defaultDate,
}: TransactionBottomSheetProps) {
  const accountsQuery = useAccountsReadQuery();
  const categoriesQuery = useCategoriesReadQuery();
  const preferenceQuery = usePreferenceQuery();
  const createMutation = useCreateTransactionMutation();

  const [transactionType, setTransactionType] =
    useState<CreateTransactionType>(defaultType);
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  // null：使用者尚未選擇，支出時採用預設分類。
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string | null>(null);
  const [transactionDate, setTransactionDate] = useState(() =>
    defaultDate ?? getLocalDateString(new Date()),
  );
  const [note, setNote] = useState('');
  const [validationError, setValidationError] = useState('');
  const retryInitialization = useOnboardingStore(
    (state) => state.retryInitialization,
  );
  const onboardingRetryable = useOnboardingStore(
    (state) => state.canRetry,
  );
  const onboardingRetrying = useOnboardingStore(
    (state) => state.isLoading,
  );

  const accounts = accountsQuery.data?.items ?? [];
  const categories = categoriesQuery.data ?? [];
  const isTransfer = transactionType === 'Transfer';
  const isSubmitting = createMutation.isPending;

  // 尚未選擇（或選擇的帳戶已不在清單）時，預設第一個帳戶。
  const effectiveAccountId = accounts.some((item) => item.id === accountId)
    ? accountId
    : (accounts[0]?.id ?? '');
  const effectiveToAccountId =
    toAccountId !== effectiveAccountId &&
    accounts.some((item) => item.id === toAccountId)
      ? toAccountId
      : '';

  const defaultCategoryId = transactionType === 'Expense'
    ? categories.find((category) =>
        category.supportsExpense
        && category.id === preferenceQuery.data?.defaultExpenseCategoryId)?.id
    : undefined;
  const categoryId = selectedCategoryId ?? defaultCategoryId ?? '';

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isSubmitting, onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError('');
    createMutation.reset();

    const numericAmount = Number(amount);
    if (amount.trim() === '' || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setValidationError('金額必須大於 0。');
      return;
    }

    if (!effectiveAccountId) {
      setValidationError('請選擇帳戶。');
      return;
    }

    if (!transactionDate) {
      setValidationError('請選擇日期。');
      return;
    }

    if (transactionDate > getLocalDateString(new Date())) {
      setValidationError('日期不可為未來日期。');
      return;
    }

    if (transactionType === 'Expense' && !categoryId) {
      setValidationError('支出必須選擇分類。');
      return;
    }

    if (isTransfer && !effectiveToAccountId) {
      setValidationError('請選擇轉入帳戶。');
      return;
    }

    const request: CreateTransactionRequest = {
      accountId: effectiveAccountId,
      toAccountId: isTransfer ? effectiveToAccountId : null,
      categoryId: isTransfer ? null : categoryId || null,
      amount: numericAmount,
      transactionType,
      transactionDate,
      note: note.trim() || null,
    };

    createMutation.mutate(request, {
      onSuccess: () => {
        onCreated?.();
        onClose();
      },
      onError: (error) => {
        // 帳戶可能已被刪除：重新載入帳戶清單。
        if (error.status === 404) {
          void accountsQuery.refetch();
        }
      },
    });
  };

  const initializationErrorCode =
    createMutation.error?.code;
  const initializationPending =
    initializationErrorCode === CATEGORY_INITIALIZATION_PENDING;
  const initializationFailed =
    initializationErrorCode === CATEGORY_INITIALIZATION_FAILED;
  const errorMessage =
    validationError ||
    (
      createMutation.error && !initializationPending && !initializationFailed
        ? getCreateErrorMessage(createMutation.error)
        : ''
    );
  const noAccounts = !accountsQuery.isLoading && accounts.length === 0;

  return (
    <div
      className="v4-transaction-sheet-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        aria-labelledby="v4-transaction-sheet-title"
        aria-modal="true"
        className="v4-transaction-sheet"
        role="dialog"
      >
        <header className="v4-transaction-sheet__header">
          <h2 id="v4-transaction-sheet-title">新增交易</h2>
          <button
            aria-label="關閉"
            className="v4-transaction-sheet__close"
            disabled={isSubmitting}
            type="button"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <form className="v4-transaction-sheet__form" onSubmit={handleSubmit}>
          <div
            aria-label="交易類型"
            className="v4-transaction-sheet__types"
            role="group"
          >
            {TYPE_OPTIONS.map((option) => (
              <button
                aria-pressed={transactionType === option.value}
                className={transactionType === option.value ? 'is-active' : ''}
                disabled={isSubmitting}
                key={option.value}
                type="button"
                onClick={() => setTransactionType(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label className="v4-transaction-sheet__field">
            金額
            <input
              autoFocus
              disabled={isSubmitting}
              inputMode="decimal"
              min="0"
              placeholder="0"
              step="any"
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          </label>

          <label className="v4-transaction-sheet__field">
            {isTransfer ? '來源帳戶' : '帳戶'}
            <select
              disabled={isSubmitting || accountsQuery.isLoading}
              value={effectiveAccountId}
              onChange={(event) => setAccountId(event.target.value)}
            >
              {accounts.length === 0 && (
                <option value="">
                  {accountsQuery.isLoading ? '載入中…' : '無可用帳戶'}
                </option>
              )}
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
          </label>

          {isTransfer ? (
            <label className="v4-transaction-sheet__field">
              轉入帳戶
              <select
                disabled={isSubmitting || accountsQuery.isLoading}
                value={effectiveToAccountId}
                onChange={(event) => setToAccountId(event.target.value)}
              >
                <option value="">請選擇轉入帳戶</option>
                {accounts
                  .filter((account) => account.id !== effectiveAccountId)
                  .map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
              </select>
            </label>
          ) : (
            <label className="v4-transaction-sheet__field">
              {transactionType === 'Expense' ? '分類' : '分類（選填）'}
              <select
                disabled={isSubmitting || categoriesQuery.isLoading}
                value={categoryId}
                onChange={(event) => setSelectedCategoryId(event.target.value)}
              >
                <option value="">
                  {transactionType === 'Expense' ? '請選擇分類' : '未分類'}
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="v4-transaction-sheet__field">
            日期
            <input
              disabled={isSubmitting}
              type="date"
              value={transactionDate}
              onChange={(event) => setTransactionDate(event.target.value)}
            />
          </label>

          <label className="v4-transaction-sheet__field">
            備註（選填）
            <input
              disabled={isSubmitting}
              maxLength={200}
              placeholder="例如：午餐"
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>

          {noAccounts && (
            <p className="v4-transaction-sheet__hint">
              尚無可用帳戶，請先建立帳戶。
            </p>
          )}
          {(accountsQuery.isError || categoriesQuery.isError) && (
            <p className="v4-transaction-sheet__error" role="alert">
              無法載入帳戶或分類，請重新整理後再試。
            </p>
          )}
          {initializationPending && (
            <p className="v4-transaction-sheet__error" role="alert">
              分類初始化尚未完成，請稍後再試。
            </p>
          )}
          {initializationFailed && (
            <div className="v4-transaction-sheet__error" role="alert">
              <p>分類初始化失敗，請先完成初始化重試。</p>
              <button
                type="button"
                disabled={!onboardingRetryable || onboardingRetrying}
                onClick={() => void retryInitialization()}
              >
                {onboardingRetrying ? '重試中…' : 'Retry'}
              </button>
            </div>
          )}
          {errorMessage && (
            <p className="v4-transaction-sheet__error" role="alert">
              {errorMessage}
            </p>
          )}

          <div className="v4-transaction-sheet__actions">
            <button
              disabled={isSubmitting}
              type="button"
              onClick={onClose}
            >
              取消
            </button>
            <button
              className="v4-transaction-sheet__submit"
              disabled={isSubmitting || noAccounts}
              type="submit"
            >
              {isSubmitting ? '儲存中…' : '新增'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
