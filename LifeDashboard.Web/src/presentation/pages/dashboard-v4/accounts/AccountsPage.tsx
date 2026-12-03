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
  const accountsQuery = useAccountsReadQuery();
  const navigate = useNavigate();
  const createAccountMutation = useCreateAccountMutation();
  const updateAccountMutation = useUpdateAccountMutation();
  const [accountForm, setAccountForm] = useState<AccountFormState>(null);
  const accounts = accountsQuery.data?.items;
  const accountGroups = accounts
    ? accountGroupDefinitions.map(({ accountType, title }) => {
        const groupAccounts = accounts.filter(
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
            accountCount={accountsQuery.data.items.length}
          />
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
              />
            ))}
          </div>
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
    </main>
  );
}
