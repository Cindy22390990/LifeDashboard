import { formatSensitiveMoney } from '../../../../i18n/formatters';
import {
  ACCOUNT_ICON_REGISTRY,
  resolveAccountIconKey,
} from '../../../../domain/accountIcons';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import type { AccountViewModel } from '../../../pages/dashboard-v4/accounts/types';

interface AccountItemProps {
  account: AccountViewModel;
  isDefaultExpenseAccount: boolean;
  isSettingDefaultExpenseAccount: boolean;
  onSetDefaultExpenseAccount?: (account: AccountViewModel) => void;
  onEdit: (account: AccountViewModel) => void;
  onViewDetails: (account: AccountViewModel) => void;
  onDeactivate: (account: AccountViewModel) => void;
}

export function AccountItem({
  account,
  isDefaultExpenseAccount,
  isSettingDefaultExpenseAccount,
  onSetDefaultExpenseAccount,
  onEdit,
  onViewDetails,
  onDeactivate,
}: AccountItemProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const iconKey = resolveAccountIconKey(account.iconKey, account.accountType);

  return (
    <article className="account-item">
      <span className="account-item__icon" aria-hidden="true">
        {ACCOUNT_ICON_REGISTRY[iconKey].symbol}
      </span>
      <div className="account-item__identity">
        <strong>{account.name}</strong>
        <p>{account.accountType}</p>
        {isDefaultExpenseAccount && (
          <span className="account-item__default-status">
            目前預設支出帳戶
          </span>
        )}
      </div>
      <strong className="account-item__balance">
        {formatSensitiveMoney(account.balance, 'zh-TW', isAmountHidden)}
      </strong>
      <div className="account-item__actions">
        {account.accountType === 'cashflow'
          && !account.isDisabled
          && !isDefaultExpenseAccount
          && onSetDefaultExpenseAccount && (
            <button
              className="account-item__default-button"
              type="button"
              onClick={() => onSetDefaultExpenseAccount(account)}
              disabled={isSettingDefaultExpenseAccount}
              aria-label={`將${account.name}設為預設支出帳戶`}
            >
              {isSettingDefaultExpenseAccount ? '設定中…' : '設為預設'}
            </button>
          )}
        <button
          className="account-item__details-button"
          type="button"
          onClick={() => onViewDetails(account)}
          aria-label={`查看${account.name}明細`}
        >
          明細
        </button>
        <button
          className="account-item__edit-button"
          type="button"
          onClick={() => onEdit(account)}
          aria-label={`編輯${account.name}`}
        >
          編輯
        </button>
        <button
          className="account-item__deactivate-button"
          type="button"
          onClick={() => onDeactivate(account)}
          aria-label={`停用${account.name}`}
        >
          停用
        </button>
      </div>
    </article>
  );
}
