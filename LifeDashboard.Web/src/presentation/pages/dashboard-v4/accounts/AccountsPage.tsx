import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { AccountSummaryCards } from '../../../components/dashboard-v4/accounts/AccountSummaryCards';
import { AccountTypeSection } from '../../../components/dashboard-v4/accounts/AccountTypeSection';
import { AccountsLoadingState } from '../../../components/dashboard-v4/accounts/AccountsLoadingState';
import './AccountsPage.css';

const accountGroupDefinitions = [
  { accountType: 'cashflow', title: '生活帳戶' },
  { accountType: 'saving', title: '儲蓄帳戶' },
  { accountType: 'invest', title: '投資帳戶' },
] as const;

export function AccountsPage() {
  const accountsQuery = useAccountsReadQuery();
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

  return (
    <main className="v4-feature-page" aria-busy={accountsQuery.isPending}>
      <FeaturePageHeader
        description="檢視資產概況，並依帳戶類型管理資金。"
        title="帳戶"
      />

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
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}
