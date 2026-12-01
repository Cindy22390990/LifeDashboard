import type {
  AccountViewModel,
  AccountViewModelType,
} from '../../../pages/dashboard-v4/accounts/types';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import { AccountItem } from './AccountItem';

interface AccountTypeSectionProps {
  accountType: AccountViewModelType;
  title: string;
  accounts: AccountViewModel[];
  accountCount: number;
  totalBalance: number;
  isLoading?: boolean;
}

export function AccountTypeSection({
  accountType,
  title,
  accounts,
  accountCount,
  totalBalance,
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
        <p className="account-type-section__empty" role="status">
          尚未建立帳戶
        </p>
      ) : (
        <div className="account-type-section__list">
          {accounts.map((account) => (
            <AccountItem key={account.id} account={account} />
          ))}
        </div>
      )}
    </section>
  );
}
