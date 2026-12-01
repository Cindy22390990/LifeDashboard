import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

interface AccountSummaryCardsProps {
  totalAssets: number;
  accountCount: number;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  isFetching?: boolean;
}

export function AccountSummaryCards({
  totalAssets,
  accountCount,
  isLoading = false,
  error,
  onRetry,
  isFetching = false,
}: AccountSummaryCardsProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);

  return (
    <section className="account-summary-cards" aria-label="資產摘要">
      {error && !isLoading && (
        <div className="account-read-error" role="alert">
          <p>{error}</p>
          {onRetry && (
            <button type="button" onClick={onRetry} disabled={isFetching}>
              重試
            </button>
          )}
        </div>
      )}
      <article>
        <p>總資產</p>
        <strong>
          {isLoading
            ? '載入中'
            : formatSensitiveMoney(totalAssets, 'zh-TW', isAmountHidden)}
        </strong>
      </article>
      <article>
        <p>帳戶數</p>
        <strong>{isLoading ? '載入中' : accountCount}</strong>
      </article>
    </section>
  );
}
