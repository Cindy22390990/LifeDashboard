import { useState, type FormEvent, type MouseEvent } from 'react';
import {
  AccountType,
  type ICreateAccountPayload,
  type IUpdateAccountPayload,
} from '../../../../domain/Account';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import {
  ACCOUNT_ICON_OPTIONS,
  resolveAccountIconKey,
  type AccountIconKey,
} from '../../../../domain/accountIcons';
import { useAccountEditDetailsQuery } from '../../../../hooks/dashboardV4/useAccountEditDetailsQuery';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import type { AccountViewModel } from '../../../pages/dashboard-v4/accounts/types';

interface AccountFormModalCommonProps {
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
}

type AccountFormModalProps = AccountFormModalCommonProps &
  (
    | {
        mode: 'create';
        defaultAccountType: AccountType;
        onCreate: (payload: ICreateAccountPayload) => Promise<void>;
      }
    | {
        mode: 'edit';
        account: AccountViewModel;
        onUpdate: (payload: IUpdateAccountPayload) => Promise<void>;
      }
  );

const accountTypeOptions = [
  { value: AccountType.Cashflow, label: '生活帳戶' },
  { value: AccountType.Saving, label: '儲蓄帳戶' },
  { value: AccountType.Invest, label: '投資帳戶' },
];

function getAccountTypeValue(accountType: AccountViewModel['accountType']): AccountType {
  switch (accountType) {
    case 'saving':
      return AccountType.Saving;
    case 'invest':
      return AccountType.Invest;
    case 'cashflow':
    case 'unknown':
    default:
      return AccountType.Cashflow;
  }
}

export function AccountFormModal(props: AccountFormModalProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const accountDetailsQuery = useAccountEditDetailsQuery(
    props.mode === 'edit' ? props.account.id : null,
  );
  const [name, setName] = useState(
    props.mode === 'edit' ? props.account.name : '',
  );
  const [type, setType] = useState<AccountType>(() =>
    props.mode === 'edit'
      ? getAccountTypeValue(props.account.accountType)
      : props.defaultAccountType,
  );
  const [initialBalance, setInitialBalance] = useState('0');
  const [allowNegativeBalance, setAllowNegativeBalance] = useState(false);
  const [selectedIconKey, setSelectedIconKey] =
    useState<AccountIconKey | null>(null);
  const [hasChangedAllowNegativeBalance, setHasChangedAllowNegativeBalance] =
    useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isEditing = props.mode === 'edit';
  const storedIconKey = props.mode === 'edit'
    ? accountDetailsQuery.data?.iconKey ?? props.account.iconKey
    : null;
  const iconKey = selectedIconKey
    ?? resolveAccountIconKey(storedIconKey, type);
  const currentAllowNegativeBalance =
    isEditing && !hasChangedAllowNegativeBalance
      ? accountDetailsQuery.data?.allowNegativeBalance ?? false
      : allowNegativeBalance;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError('請輸入帳戶名稱。');
      return;
    }

    if (props.mode === 'create') {
      const parsedInitialBalance = Number(initialBalance);
      if (!Number.isFinite(parsedInitialBalance)) {
        setValidationError('請輸入有效的初始餘額。');
        return;
      }

      setValidationError(null);
      await props.onCreate({
        name: trimmedName,
        type,
        initialBalance: parsedInitialBalance,
        allowNegativeBalance: currentAllowNegativeBalance,
        iconKey,
      });
      return;
    }

    setValidationError(null);
    await props.onUpdate({
      name: trimmedName,
      type,
      allowNegativeBalance: currentAllowNegativeBalance,
      iconKey,
    });
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !props.isSubmitting) {
      props.onClose();
    }
  };

  return (
    <div
      className="account-form-modal__backdrop"
      role="presentation"
      onMouseDown={handleBackdropClick}
    >
      <section
        className="account-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-form-modal-title"
      >
        <div className="account-form-modal__heading">
          <h2 id="account-form-modal-title">
            {isEditing ? '編輯帳戶' : '新增帳戶'}
          </h2>
          <button
            type="button"
            className="account-form-modal__close"
            aria-label="關閉"
            onClick={props.onClose}
            disabled={props.isSubmitting}
          >
            ×
          </button>
        </div>

        {isEditing && !accountDetailsQuery.data ? (
          <div className="account-form-modal__detail-state">
            {accountDetailsQuery.isPending ? (
              <p role="status">正在載入帳戶設定…</p>
            ) : accountDetailsQuery.isError ? (
              <>
                <p className="account-form-modal__error" role="alert">
                  {accountDetailsQuery.error.detail ||
                    '無法載入帳戶設定，請稍後再試。'}
                </p>
                <button
                  type="button"
                  onClick={() => void accountDetailsQuery.refetch()}
                  disabled={accountDetailsQuery.isFetching}
                >
                  重試
                </button>
              </>
            ) : null}
          </div>
        ) : (
          <form className="account-form-modal__form" onSubmit={handleSubmit}>
            <label>
              帳戶名稱
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                required
              />
            </label>

            <label>
              帳戶類型
              <select
                value={type}
                onChange={(event) => {
                  const nextType = accountTypeOptions.find(
                    (option) => String(option.value) === event.target.value,
                  );
                  if (nextType) {
                    setType(nextType.value);
                  }
                }}
              >
                {accountTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            {props.mode === 'edit' && (
              <div className="account-form-modal__read-only-field">
                <span>目前餘額</span>
                <strong>
                  {formatSensitiveMoney(
                    props.account.balance,
                    'zh-TW',
                    isAmountHidden,
                  )}
                </strong>
              </div>
            )}

            <fieldset className="account-form-modal__icon-picker">
              <legend>帳戶圖示</legend>
              <div className="account-form-modal__icon-options">
                {ACCOUNT_ICON_OPTIONS.map((option) => (
                  <label
                    className="account-form-modal__icon-option"
                    data-selected={iconKey === option.key}
                    key={option.key}
                  >
                    <input
                      checked={iconKey === option.key}
                      name="account-icon"
                      onChange={() => setSelectedIconKey(option.key)}
                      type="radio"
                      value={option.key}
                    />
                    <span aria-hidden="true">{option.symbol}</span>
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {!isEditing && (
              <label>
                初始餘額
                <input
                  type="number"
                  step="0.01"
                  value={initialBalance}
                  onChange={(event) => setInitialBalance(event.target.value)}
                  required
                />
              </label>
            )}

            <label className="account-form-modal__checkbox">
              <input
                type="checkbox"
                checked={currentAllowNegativeBalance}
                onChange={(event) => {
                  setAllowNegativeBalance(event.target.checked);
                  setHasChangedAllowNegativeBalance(true);
                }}
              />
              允許餘額為負
            </label>

            {(validationError || props.error) && (
              <p className="account-form-modal__error" role="alert">
                {validationError ?? props.error}
              </p>
            )}

            <div className="account-form-modal__actions">
              <button
                type="button"
                onClick={props.onClose}
                disabled={props.isSubmitting}
              >
                取消
              </button>
              <button type="submit" disabled={props.isSubmitting}>
                {props.isSubmitting
                  ? '儲存中…'
                  : isEditing
                    ? '儲存變更'
                    : '建立帳戶'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
