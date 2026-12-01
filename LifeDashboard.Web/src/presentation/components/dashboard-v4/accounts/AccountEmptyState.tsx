interface AccountEmptyStateProps {
  accountTypeLabel: string;
}

export function AccountEmptyState({
  accountTypeLabel,
}: AccountEmptyStateProps) {
  return (
    <div className="account-empty-state" role="status">
      尚未建立{accountTypeLabel}帳戶
    </div>
  );
}
