import { useState, type FormEvent } from 'react';
import type { CategoryLimitItemDto } from '../../../../api/dashboard-v4/dto/categoryLimitDto';
import {
  useCategoryLimitSuggestionsQuery,
  useCategoryLimitsQuery,
  useUpdateCategoryLimitsMutation,
} from '../../../../hooks/dashboardV4/useCategoryLimits';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import './CategoryLimitsCard.css';

const NEAR_LIMIT_PERCENT = 90;

interface CategoryLimitsCardProps {
  currentDate: string;
  /** 要檢視進度的週期內任一天。 */
  periodDate: string;
  livingLimit: number | null;
  formatMoney: (amount: number) => string;
}

function getBucketLabel(item: CategoryLimitItemDto) {
  return item.bucketType === 1 ? '生活' : '娛樂';
}

export function CategoryLimitsCard({
  currentDate,
  periodDate,
  livingLimit,
  formatMoney,
}: CategoryLimitsCardProps) {
  const limitsQuery = useCategoryLimitsQuery(periodDate);
  const suggestionsQuery = useCategoryLimitSuggestionsQuery(currentDate);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const updateMutation = useUpdateCategoryLimitsMutation();
  const [drafts, setDrafts] = useState<Record<string, string> | null>(null);
  const [bucketFilter, setBucketFilter] = useState('');
  const [validationError, setValidationError] = useState('');
  const items = limitsQuery.data?.items ?? [];
  const limitedItems = items.filter((item) => item.limit !== null);
  const visibleItems = limitedItems.filter(
    (item) => !bucketFilter || String(item.bucketType) === bucketFilter,
  );

  const suggestions = showSuggestions ? suggestionsQuery.data : undefined;
  const hasEnoughData = suggestions !== undefined
    && suggestions.completedPeriods >= suggestions.requiredPeriods;
  const suggestionById = new Map(
    hasEnoughData
      ? suggestions.items.map((item) => [item.categoryId, item])
      : [],
  );
  const draftTotal = Object.values(drafts ?? {})
    .reduce((total, value) => total + (Number(value) || 0), 0);

  const requestSuggestions = async () => {
    const { data } = await suggestionsQuery.refetch();
    if (!data) return;
    setShowSuggestions(true);
    if (data.completedPeriods >= data.requiredPeriods) openDialog();
  };

  const openManually = () => {
    setShowSuggestions(false);
    openDialog();
  };

  const openDialog = () => {
    updateMutation.reset();
    setValidationError('');
    setDrafts(Object.fromEntries(
      items.map((item) => [item.categoryId, item.limit?.toString() ?? '']),
    ));
  };

  const closeDialog = () => {
    if (!updateMutation.isPending) setDrafts(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!drafts) return;

    const parsed = items.map((item) => {
      const value = (drafts[item.categoryId] ?? '').trim();
      return { item, limit: value === '' ? null : Number(value) };
    });
    if (parsed.some(({ limit }) =>
      limit !== null && (!Number.isFinite(limit) || limit <= 0))) {
      setValidationError('額度必須大於 0；不設上限請留空。');
      return;
    }

    const changed = parsed
      .filter(({ item, limit }) => limit !== item.limit)
      .map(({ item, limit }) => ({ categoryId: item.categoryId, limit }));
    if (changed.length === 0) {
      setDrafts(null);
      return;
    }

    setValidationError('');
    updateMutation.mutate(
      { items: changed },
      { onSuccess: () => setDrafts(null) },
    );
  };

  return (
    <DashboardCard id="category-budgets" title="分類預算進度">
      {limitsQuery.isPending && <p role="status">載入分類額度中…</p>}
      {limitsQuery.isError && (
        <p role="alert">無法載入分類額度：{limitsQuery.error.detail}</p>
      )}
      {limitsQuery.isSuccess && (
        <>
          {items.length > 0 && (
            <button
              disabled={suggestionsQuery.isFetching}
              onClick={() => void requestSuggestions()}
              type="button"
            >
              系統額度建議
            </button>
          )}
          {suggestionsQuery.isError && (
            <p role="alert">無法載入額度建議：{suggestionsQuery.error.detail}</p>
          )}
          {suggestions && !hasEnoughData && (
            <div>
              <p role="status">
                目前資料不足（已完成 {suggestions.completedPeriods} /
                {' '}{suggestions.requiredPeriods} 個完整預算週期）。
                累積足夠後會依消費紀錄提供建議，你也可以先自行建立。
              </p>
              <button onClick={() => setShowSuggestions(false)} type="button">
                知道了
              </button>
              <button onClick={openManually} type="button">自行建立額度</button>
            </div>
          )}
          {limitedItems.length === 0 ? (
            <div>
              <p role="status">
                {items.length === 0
                  ? '目前沒有歸屬為生活或娛樂的支出分類，請先到分類頁設定預算歸屬。'
                  : '目前尚未建立分類額度。'}
              </p>
              {items.length > 0 && (
                <button onClick={openManually} type="button">立即建立</button>
              )}
            </div>
          ) : (
            <>
              <div className="category-limits__toolbar">
                <label>
                  檢視：
                  <select
                    onChange={(event) => setBucketFilter(event.target.value)}
                    value={bucketFilter}
                  >
                    <option value="">全部歸屬</option>
                    <option value="1">生活</option>
                    <option value="2">娛樂</option>
                  </select>
                </label>
                <button onClick={openManually} type="button">管理額度</button>
              </div>
              {visibleItems.length === 0 && (
                <p role="status">此歸屬尚未設定分類額度。</p>
              )}
              <ul className="category-limits__list">
                {visibleItems.map((item) => {
                  const limit = item.limit ?? 0;
                  const percent = Math.round((item.spent / limit) * 100);
                  const isOver = item.spent > limit;
                  return (
                    <li key={item.categoryId}>
                      <div className="category-limits__row">
                        <strong>
                          {item.icon} {item.name}［{getBucketLabel(item)}］
                        </strong>
                        <span>
                          {isOver
                            ? `已超過建議額度 ${formatMoney(item.spent - limit)}`
                            : `剩餘 ${formatMoney(limit - item.spent)} / ${formatMoney(limit)}`}
                        </span>
                      </div>
                      <progress
                        aria-label={`${item.name} 已使用 ${percent}%`}
                        max={100}
                        value={Math.min(percent, 100)}
                      />
                      <div className="category-limits__row">
                        <span>目前已花 {formatMoney(item.spent)}（{percent}%）</span>
                        <span>
                          {isOver
                            ? '已超額（仍可繼續記帳）'
                            : percent >= NEAR_LIMIT_PERCENT
                              ? '接近建議額度'
                              : '安全範圍內'}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </>
      )}
      {drafts && (
        <div
          className="category-limits__backdrop"
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeDialog();
          }}
          role="presentation"
        >
          <form
            aria-labelledby="category-limits-dialog-title"
            aria-modal="true"
            className="category-limits__dialog"
            noValidate
            onSubmit={handleSubmit}
            role="dialog"
          >
            <h2 id="category-limits-dialog-title">管理分類額度</h2>
            <p>
              僅顯示預算歸屬為「生活」或「娛樂」的支出分類。
              留空代表不設個別上限。
            </p>
            {hasEnoughData && (
              <>
                <p>
                  已分析 {suggestions.startDate} ~ {suggestions.endDate}
                  {' '}共 {suggestions.requiredPeriods} 個週期。
                  建議值不會自動套用，儲存後才會生效。
                </p>
                <button
                  disabled={updateMutation.isPending || suggestions.items.length === 0}
                  onClick={() => setDrafts({
                    ...drafts,
                    ...Object.fromEntries(suggestions.items.map(
                      (item) => [item.categoryId, String(item.suggested)],
                    )),
                  })}
                  type="button"
                >
                  全部套用建議
                </button>
              </>
            )}
            {items.map((item, index) => (
              <label key={item.categoryId}>
                <span>
                  {item.icon} {item.name}［{getBucketLabel(item)}］
                  {suggestionById.has(item.categoryId) && (
                    <small>
                      {' '}平均 {formatMoney(suggestionById.get(item.categoryId)!.average)}
                      ，建議 {formatMoney(suggestionById.get(item.categoryId)!.suggested)}
                    </small>
                  )}
                </span>
                <input
                  autoFocus={index === 0}
                  disabled={updateMutation.isPending}
                  inputMode="decimal"
                  min="0"
                  onChange={(event) => setDrafts({
                    ...drafts,
                    [item.categoryId]: event.target.value,
                  })}
                  placeholder="不限制"
                  step="0.01"
                  type="number"
                  value={drafts[item.categoryId] ?? ''}
                />
              </label>
            ))}
            {livingLimit !== null && (
              <p role="status">
                額度加總：{formatMoney(draftTotal)}（
                {draftTotal <= livingLimit ? '未超過' : '已超過'}
                生活預算 {formatMoney(livingLimit)}）
              </p>
            )}
            {(validationError || updateMutation.error) && (
              <p role="alert">
                {validationError
                  || updateMutation.error?.detail
                  || '無法儲存分類額度，請稍後再試。'}
              </p>
            )}
            <div className="category-limits__actions">
              <button
                disabled={updateMutation.isPending}
                onClick={closeDialog}
                type="button"
              >
                取消
              </button>
              <button disabled={updateMutation.isPending} type="submit">
                {updateMutation.isPending ? '儲存中…' : '儲存額度設定'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardCard>
  );
}
