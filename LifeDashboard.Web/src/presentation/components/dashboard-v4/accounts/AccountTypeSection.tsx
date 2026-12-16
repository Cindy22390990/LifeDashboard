import type {
  AccountViewModel,
  AccountViewModelType,
} from '../../../pages/dashboard-v4/accounts/types';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import { AccountItem } from './AccountItem';
import { AccountEmptyState } from './AccountEmptyState';

interface AccountTypeSectionProps {
  accountType: AccountViewModelType;
  title: string;
  accounts: AccountViewModel[];
  accountCount: number;
  totalBalance: number;
  onAddAccount: (accountType: AccountViewModelType) => void;
  onEditAccount: (account: AccountViewModel) => void;
  onViewAccount: (account: AccountViewModel) => void;
  onDeactivateAccount: (account: AccountViewModel) => void;
  defaultExpenseAccountId: string | null;
  isSettingDefaultExpenseAccount: boolean;
  onSetDefaultExpenseAccount?: (account: AccountViewModel) => void;
  isLoading?: boolean;
}

export function AccountTypeSection({
  accountType,
  title,
  accounts,
  accountCount,
  totalBalance,
  onAddAccount,
  onEditAccount,
  onViewAccount,
  onDeactivateAccount,
  defaultExpenseAccountId,
  isSettingDefaultExpenseAccount,
  onSetDefaultExpenseAccount,
  isLoading = false,
}: AccountTypeSectionProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);

  return (
    <section
      className="account-type-section"
      aria-labelledby={`account-${accountType}-title`}
    >
      <h2 id={`account-${accountType}-title`}>{title}</h2>
      <div className="account-type-section__summary">
        <span>{accountCount} 個帳戶</span>
        <strong>
          總額 {formatSensitiveMoney(totalBalance, 'zh-TW', isAmountHidden)}
        </strong>
      </div>
      {isLoading ? (
        <p role="status">正在載入帳戶…</p>
      ) : accounts.length === 0 ? (
        <AccountEmptyState
          accountTypeLabel={title}
          onAddAccount={() => onAddAccount(accountType)}
        />
      ) : (
        <div className="account-type-section__list">
          {accounts.map((account) => (
            <AccountItem
              key={account.id}
              account={account}
              isDefaultExpenseAccount={
                account.accountType === 'cashflow'
                && account.id === defaultExpenseAccountId
              }
              isSettingDefaultExpenseAccount={isSettingDefaultExpenseAccount}
              onSetDefaultExpenseAccount={onSetDefaultExpenseAccount}
              onEdit={onEditAccount}
              onViewDetails={onViewAccount}
              onDeactivate={onDeactivateAccount}
            />
          ))}
        </div>
      )}
    </section>
  );
}
