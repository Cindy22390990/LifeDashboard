import { useState } from 'react';
import {
  useNavigate,
} from 'react-router-dom';
import {
  AccountType,
  type ICreateAccountPayload,
  type IUpdateAccountPayload,
} from '../../../../domain/Account';
import { useCreateAccountMutation } from '../../../../hooks/dashboardV4/useCreateAccountMutation';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useUpdateAccountMutation } from '../../../../hooks/dashboardV4/useUpdateAccountMutation';
import { useDeleteAccountMutation } from '../../../../hooks/dashboardV4/useDeleteAccountMutation';
import { useRestoreAccountMutation } from '../../../../hooks/dashboardV4/useRestoreAccountMutation';
import { usePreferenceQuery } from '../../../../hooks/dashboardV4/usePreferenceQuery';
import { useSetDefaultExpenseAccountMutation } from '../../../../hooks/dashboardV4/useSetDefaultExpenseAccountMutation';
import { AccountFormModal } from '../../../components/dashboard-v4/accounts/AccountFormModal';
import { AccountSummaryCards } from '../../../components/dashboard-v4/accounts/AccountSummaryCards';
import { AccountTypeSection } from '../../../components/dashboard-v4/accounts/AccountTypeSection';
import { AccountsLoadingState } from '../../../components/dashboard-v4/accounts/AccountsLoadingState';
import type {
  AccountViewModel,
  AccountViewModelType,
} from './types';
import './AccountsPage.css';

const accountGroupDefinitions = [
  { accountType: 'cashflow', title: '生活帳戶' },
  { accountType: 'saving', title: '儲蓄帳戶' },
  { accountType: 'invest', title: '投資帳戶' },
] as const;

const accountTypeLabels: Record<AccountViewModelType, string> = {
  cashflow: '生活帳戶',
  saving: '儲蓄帳戶',
  invest: '投資帳戶',
  unknown: '其他帳戶',
};

type AccountFormState =
  | { mode: 'create'; defaultAccountType: AccountType }
  | { mode: 'edit'; account: AccountViewModel }
  | null;

function toApiAccountType(accountType: AccountViewModelType): AccountType | null {
  switch (accountType) {
    case 'cashflow':
      return AccountType.Cashflow;
    case 'saving':
      return AccountType.Saving;
    case 'invest':
      return AccountType.Invest;
    case 'unknown':
      return null;
  }
}

export function AccountsPage() {
  const [showDisabledAccounts, setShowDisabledAccounts] = useState(true);
  const accountsQuery = useAccountsReadQuery(showDisabledAccounts);
  const navigate = useNavigate();
  const createAccountMutation = useCreateAccountMutation();
  const updateAccountMutation = useUpdateAccountMutation();
  const [accountForm, setAccountForm] = useState<AccountFormState>(null);
  const [accountToDeactivate, setAccountToDeactivate] =
    useState<AccountViewModel | null>(null);
  const deleteAccountMutation = useDeleteAccountMutation();
  const restoreAccountMutation = useRestoreAccountMutation();
  const preferenceQuery = usePreferenceQuery();
  const setDefaultExpenseAccountMutation =
    useSetDefaultExpenseAccountMutation();
  const allAccounts = accountsQuery.data?.items ?? [];
  const activeAccounts = allAccounts.filter((account) => !account.isDisabled);
  const disabledAccounts = allAccounts.filter((account) => account.isDisabled);
  const accountGroups = accountsQuery.data
    ? accountGroupDefinitions.map(({ accountType, title }) => {
        const groupAccounts = activeAccounts.filter(
          (account) => account.accountType === accountType,
        );

        return {
          accountType,
          title,
          accounts: groupAccounts,
          accountCount: groupAccounts.length,
          totalBalance: groupAccounts.reduce(
            (total, account) => total + account.balance,
            0,
          ),
        };
      })
    : [];

  const openCreateAccount = (accountType: AccountViewModelType = 'cashflow') => {
    const defaultAccountType = toApiAccountType(accountType);
    if (defaultAccountType === null) return;

    createAccountMutation.reset();
    updateAccountMutation.reset();
    setAccountForm({ mode: 'create', defaultAccountType });
  };

  const openEditAccount = (account: AccountViewModel) => {
    createAccountMutation.reset();
    updateAccountMutation.reset();
    setAccountForm({ mode: 'edit', account });
  };

  const openAccountDetails = (account: AccountViewModel) => {
    navigate(`/dashboard-v4/accounts/${account.id}`);
  };

  const closeAccountForm = () => {
    if (createAccountMutation.isPending || updateAccountMutation.isPending) return;
    setAccountForm(null);
  };

  const closeDeactivateDialog = () => {
    if (deleteAccountMutation.isPending) return;
    setAccountToDeactivate(null);
    deleteAccountMutation.reset();
  };

  const confirmDeactivateAccount = () => {
    if (!accountToDeactivate) return;
    deleteAccountMutation.mutate(accountToDeactivate.id, {
      onSuccess: () => setAccountToDeactivate(null),
    });
  };

  const handleCreateAccount = async (payload: ICreateAccountPayload) => {
    try {
      await createAccountMutation.mutateAsync(payload);
      setAccountForm(null);
    } catch {
      // The mutation error is rendered inside the modal.
    }
  };

  const handleUpdateAccount = async (payload: IUpdateAccountPayload) => {
    const editingForm = accountForm;
    if (editingForm?.mode !== 'edit') return;

    try {
      await updateAccountMutation.mutateAsync({
        id: editingForm.account.id,
        request: payload,
      });
      setAccountForm(null);
    } catch {
      // The mutation error is rendered inside the modal.
    }
  };

  const mutationError =
    createAccountMutation.error?.detail ??
    updateAccountMutation.error?.detail ??
    null;

  return (
    <main className="v4-feature-page" aria-busy={accountsQuery.isPending}>
      <header className="accounts-page__heading">
        <div>
          <h1>帳戶</h1>
          <p>檢視資產概況，並依帳戶類型管理資金。</p>
        </div>
        <button
          className="accounts-page__create-button"
          type="button"
          onClick={() => openCreateAccount()}
        >
          ＋ 新增帳戶
        </button>
      </header>

      {preferenceQuery.isError && (
        <section className="accounts-preference-error" role="alert">
          <p>
            {preferenceQuery.error.detail || '無法載入預設帳戶設定。'}
          </p>
          <button
            type="button"
            onClick={() => void preferenceQuery.refetch()}
            disabled={preferenceQuery.isFetching}
          >
            重試
          </button>
        </section>
      )}
      {setDefaultExpenseAccountMutation.error && (
        <p className="accounts-preference-error" role="alert">
          {setDefaultExpenseAccountMutation.error.detail
            || '無法設定預設支出帳戶。'}
        </p>
      )}

      {accountsQuery.isPending && <AccountsLoadingState />}

      {accountsQuery.isError && (
        <section className="account-read-error" role="alert">
          <p>
            {accountsQuery.error.detail || '無法載入帳戶資料，請稍後再試。'}
          </p>
          <button
            type="button"
            onClick={() => void accountsQuery.refetch()}
            disabled={accountsQuery.isFetching}
          >
            重試
          </button>
        </section>
      )}

      {accountsQuery.data && (
        <>
          <AccountSummaryCards
            totalAssets={accountsQuery.data.totalAssets}
            accountCount={activeAccounts.length}
          />
          <h2 className="accounts-page__section-heading">使用中帳戶</h2>
          <div className="accounts-type-grid">
            {accountGroups.map((group) => (
              <AccountTypeSection
                key={group.accountType}
                accountType={group.accountType}
                title={group.title}
                accounts={group.accounts}
                accountCount={group.accountCount}
                totalBalance={group.totalBalance}
                onAddAccount={openCreateAccount}
                onEditAccount={openEditAccount}
                onViewAccount={openAccountDetails}
                defaultExpenseAccountId={
                  preferenceQuery.data?.defaultExpenseAccountId ?? null
                }
                isSettingDefaultExpenseAccount={
                  setDefaultExpenseAccountMutation.isPending
                }
                onSetDefaultExpenseAccount={
                  preferenceQuery.isSuccess
                    ? (account) =>
                        setDefaultExpenseAccountMutation.mutate(account.id)
                    : undefined
                }
                onDeactivateAccount={(account) => {
                  deleteAccountMutation.reset();
                  setAccountToDeactivate(account);
                }}
              />
            ))}
          </div>
          <label className="accounts-page__disabled-toggle">
            <input
              checked={showDisabledAccounts}
              onChange={(event) => setShowDisabledAccounts(event.target.checked)}
              type="checkbox"
            />
            顯示已停用帳戶
          </label>
          {showDisabledAccounts && (
            <section
              aria-labelledby="accounts-disabled-title"
              className="accounts-disabled"
            >
              <h2 id="accounts-disabled-title">已停用帳戶</h2>
              <p className="accounts-disabled__description">
                停用後不可新增交易，但歷史交易仍會保留。
              </p>
              {restoreAccountMutation.error && (
                <p className="accounts-disabled__error" role="alert">
                  {restoreAccountMutation.error.detail
                    || '無法重新啟用帳戶，請稍後再試。'}
                </p>
              )}
              {disabledAccounts.length === 0 ? (
                <p className="accounts-disabled__empty">沒有已停用帳戶。</p>
              ) : (
                <ul className="accounts-disabled__list">
                  {disabledAccounts.map((account) => (
                    <li className="accounts-disabled__item" key={account.id}>
                      <div className="accounts-disabled__identity">
                        <strong>{account.name}</strong>
                        <span>{accountTypeLabels[account.accountType]}</span>
                      </div>
                      <span className="accounts-disabled__status">已停用</span>
                      <button
                        aria-label={`重新啟用${account.name}`}
                        disabled={restoreAccountMutation.isPending}
                        onClick={() => restoreAccountMutation.mutate(account.id)}
                        type="button"
                      >
                        {restoreAccountMutation.isPending
                          ? '重新啟用中…'
                          : '重新啟用'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}

      {accountForm?.mode === 'create' && (
        <AccountFormModal
          key="create"
          mode="create"
          defaultAccountType={accountForm.defaultAccountType}
          isSubmitting={createAccountMutation.isPending}
          error={mutationError}
          onClose={closeAccountForm}
          onCreate={handleCreateAccount}
        />
      )}
      {accountForm?.mode === 'edit' && (
        <AccountFormModal
          key={accountForm.account.id}
          mode="edit"
          account={accountForm.account}
          isSubmitting={updateAccountMutation.isPending}
          error={mutationError}
          onClose={closeAccountForm}
          onUpdate={handleUpdateAccount}
        />
      )}
      {accountToDeactivate && (
        <div
          className="account-form-modal__backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeactivateDialog();
            }
          }}
          role="presentation"
        >
          <section
            aria-describedby="account-deactivate-description"
            aria-labelledby="account-deactivate-title"
            aria-modal="true"
            className="account-form-modal account-deactivate-dialog"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                closeDeactivateDialog();
              }
            }}
            role="dialog"
          >
            <div className="account-form-modal__heading">
              <h2 id="account-deactivate-title">停用帳戶</h2>
            </div>
            <p id="account-deactivate-description">
              確定停用「{accountToDeactivate.name}」？
            </p>
            <p>停用後仍保留歷史交易，並可隨時重新啟用。</p>
            {deleteAccountMutation.error && (
              <p className="account-form-modal__error" role="alert">
                {deleteAccountMutation.error.detail}
              </p>
            )}
            <div className="account-form-modal__actions">
              <button
                disabled={deleteAccountMutation.isPending}
                onClick={closeDeactivateDialog}
                type="button"
              >
                取消
              </button>
              <button
                disabled={deleteAccountMutation.isPending}
                onClick={confirmDeactivateAccount}
                type="button"
              >
                {deleteAccountMutation.isPending ? '停用中…' : '確認停用'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
