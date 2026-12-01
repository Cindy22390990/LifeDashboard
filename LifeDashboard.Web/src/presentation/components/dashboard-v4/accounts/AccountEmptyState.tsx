interface AccountEmptyStateProps {
  accountTypeLabel: string;
  onAddAccount: () => void;
}

export function AccountEmptyState({
  accountTypeLabel,
  onAddAccount,
}: AccountEmptyStateProps) {
  return (
    <div className="account-empty-state">
      <p role="status">尚未建立{accountTypeLabel}</p>
      <button type="button" onClick={onAddAccount}>
        ＋ 新增帳戶
      </button>
    </div>
  );
}
