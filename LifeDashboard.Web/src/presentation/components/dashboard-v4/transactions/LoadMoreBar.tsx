interface LoadMoreBarProps {
  loadedCount: number;
  hasMore: boolean;
  isLoading: boolean;
  currentPage: number;
  totalPages: number;
  onLoadMore: () => void;
}

export function LoadMoreBar({
  loadedCount,
  hasMore,
  isLoading,
  currentPage,
  totalPages,
  onLoadMore,
}: LoadMoreBarProps) {
  return (
    <div className="transaction-load-more" aria-busy={isLoading}>
      <p role="status">
        {totalPages > 0
          ? `第 ${currentPage}/${totalPages} 頁 · 已載入 ${loadedCount} 筆`
          : `已載入全部 ${loadedCount} 筆`}
      </p>
      {hasMore && (
        <button type="button" onClick={onLoadMore} disabled={isLoading}>
          {isLoading ? '載入中…' : '載入更多'}
        </button>
      )}
    </div>
  );
}
