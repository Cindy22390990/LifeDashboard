import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import type { AccountViewModel } from '../../../pages/dashboard-v4/accounts/types';

interface AccountItemProps {
  account: AccountViewModel;
  onEdit: (account: AccountViewModel) => void;
}

export function AccountItem({ account, onEdit }: AccountItemProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);

  return (
    <article className="account-item">
      <span className="account-item__icon" aria-hidden="true">▣</span>
      <div className="account-item__identity">
        <strong>{account.name}</strong>
        <p>{account.accountType}</p>
      </div>
      <strong className="account-item__balance">
        {formatSensitiveMoney(account.balance, 'zh-TW', isAmountHidden)}
      </strong>
      <button
        className="account-item__edit-button"
        type="button"
        onClick={() => onEdit(account)}
        aria-label={`編輯${account.name}`}
      >
        編輯
      </button>
    </article>
  );
}
