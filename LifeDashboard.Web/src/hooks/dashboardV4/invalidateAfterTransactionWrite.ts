import type { QueryClient } from '@tanstack/react-query';
import { dashboardV4Keys } from '../../api/queryKeys';

export function invalidateBudgetRadarQueries(
  queryClient: QueryClient,
): Promise<void> {
  return queryClient.invalidateQueries({
    queryKey: dashboardV4Keys.budget.radarAll(),
  });
}

/**
 * 交易寫入成功後 invalidate 受影響的 query。
 * 回傳 Promise，讓 mutation 等 refetch 完成才算成功。
 */
export function invalidateAfterTransactionWrite(
  queryClient: QueryClient,
): Promise<unknown> {
  return Promise.all([
    // 交易列表（含 infinite query，key 以 ['transactions'] 為前綴）與摘要
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.transactions.all(),
    }),
    // 首頁今日支出與預算
    queryClient.invalidateQueries({ queryKey: dashboardV4Keys.home() }),
    // 首頁總資產摘要與月曆（月標記、當日明細）
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.dashboard.all(),
    }),
    // 帳戶餘額
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.accounts.all(),
    }),
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.me.assets(),
    }),
    // 固定支出的繳納狀態由交易決定
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.fixedCommitments.all(),
    }),
    invalidateBudgetRadarQueries(queryClient),
  ]);
}
