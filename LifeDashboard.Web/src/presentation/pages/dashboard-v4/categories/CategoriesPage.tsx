import { useState } from 'react';
import type { UpdateCategoryRequestDto } from '../../../../api/dashboard-v4/dto/categoryMutationDto';
import { BucketType } from '../../../../domain/Category';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import { FilterChip } from '../../../components/dashboard-v4/common/FilterChip';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { useCreateCategoryMutation } from '../../../../hooks/dashboardV4/useCreateCategoryMutation';
import { useCategoriesReadQuery } from '../../../../hooks/dashboardV4/useCategoriesReadQuery';
import { useDeleteCategoryMutation } from '../../../../hooks/dashboardV4/useDeleteCategoryMutation';
import { useCategoryLimitsQuery } from '../../../../hooks/dashboardV4/useCategoryLimits';
import { formatCurrency } from '../../../../i18n/formatters';
import { usePreferenceQuery } from '../../../../hooks/dashboardV4/usePreferenceQuery';
import { useSetDefaultExpenseCategoryMutation } from '../../../../hooks/dashboardV4/useSetDefaultExpenseCategoryMutation';
import { useUpdateCategoryMutation } from '../../../../hooks/dashboardV4/useUpdateCategoryMutation';
import type { V4CategoryReadViewModel } from '../../../../mappers/dashboardV4';
import './CategoriesPage.css';

type CategoryFilter = 'all' | 'expense' | 'income';
type CategorySort = 'default' | 'usageCount';

interface CategoryDraft {
  name: string;
  icon: string;
  bucketType: BucketType;
  supportsExpense: boolean;
  supportsIncome: boolean;
}

type CategoryDialogState =
  | { mode: 'create'; draft: CategoryDraft }
  | { mode: 'edit'; id: string; draft: CategoryDraft };

const categoryIcons = ['🍱', '🚇', '🎁', '🎮', '💰', '🏥', '🛍️', '☕', '🏠', '•'];

const bucketTypeOptions: Array<{ value: BucketType; label: string }> = [
  { value: BucketType.Living, label: '生活' },
  { value: BucketType.Entertainment, label: '娛樂' },
  { value: BucketType.Savings, label: '儲蓄' },
  { value: BucketType.Investment, label: '投資' },
  { value: BucketType.Responsibility, label: '責任支出' },
];

const bucketTypeLabels: Record<string, string> = {
  Living: '生活',
  Entertainment: '娛樂',
  Savings: '儲蓄',
  Investment: '投資',
  Responsibility: '責任支出',
};

function createCategoryDraft(category: V4CategoryReadViewModel): CategoryDraft {
  return {
    name: category.name,
    icon: category.icon,
    bucketType: category.bucketType,
    supportsExpense: category.supportsExpense,
    supportsIncome: category.supportsIncome,
  };
}

function getLocalToday() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

export function CategoriesPage() {
  const categoriesQuery = useCategoriesReadQuery();
  const categories = categoriesQuery.data ?? [];
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [sort, setSort] = useState<CategorySort>('default');
  const [search, setSearch] = useState('');
  const [dialogState, setDialogState] = useState<CategoryDialogState | null>(null);
  const [categoryToDelete, setCategoryToDelete] =
    useState<V4CategoryReadViewModel | null>(null);
  const createCategoryMutation = useCreateCategoryMutation();
  const deleteCategoryMutation = useDeleteCategoryMutation();
  const updateCategoryMutation = useUpdateCategoryMutation();
  const preferenceQuery = usePreferenceQuery();
  const limitsQuery = useCategoryLimitsQuery(getLocalToday());
  // 只有可設定額度的分類才會有項目。
  const limitItems = new Map(
    limitsQuery.data?.items.map((item) => [item.categoryId, item]),
  );
  const getLimitText = (categoryId: string) => {
    const item = limitItems.get(categoryId);
    if (!item) return '';
    return item.limit === null
      ? '（未設個別額度）'
      : `（額度 ${formatCurrency(item.limit, 'zh-TW')}）`;
  };
  const setDefaultCategoryMutation = useSetDefaultExpenseCategoryMutation();
  const defaultCategoryId =
    preferenceQuery.data?.defaultExpenseCategoryId ?? null;
  const errorMessage =
    categoriesQuery.error?.detail ||
    '無法載入分類資料，請稍後再試。';
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const visibleCategories = categories.filter((category) => {
    const matchesSearch = category.name.toLocaleLowerCase().includes(normalizedSearch);
    const matchesType =
      filter === 'all' ||
      (filter === 'expense' && category.supportsExpense) ||
      (filter === 'income' && category.supportsIncome);

    return matchesSearch && matchesType;
  });
  if (sort === 'usageCount') {
    visibleCategories.sort((left, right) => right.usageCount - left.usageCount);
  }
  const closeDialog = () => {
    setDialogState(null);
    createCategoryMutation.reset();
    updateCategoryMutation.reset();
  };
  const openCreateDialog = () => {
    createCategoryMutation.reset();
    updateCategoryMutation.reset();
    setDialogState({
      mode: 'create',
      draft: {
        name: '',
        icon: categoryIcons[0],
        bucketType: BucketType.Living,
        supportsExpense: true,
        supportsIncome: false,
      },
    });
  };
  const openEditDialog = (category: V4CategoryReadViewModel) => {
    createCategoryMutation.reset();
    updateCategoryMutation.reset();
    setDialogState({
      mode: 'edit',
      id: category.id,
      draft: createCategoryDraft(category),
    });
  };
  const openDeleteConfirmation = (category: V4CategoryReadViewModel) => {
    deleteCategoryMutation.reset();
    setCategoryToDelete(category);
  };
  const closeDeleteConfirmation = () => {
    setCategoryToDelete(null);
    deleteCategoryMutation.reset();
  };
  const confirmDelete = () => {
    if (!categoryToDelete) {
      return;
    }

    deleteCategoryMutation.mutate(categoryToDelete.id, {
      onSuccess: () => setCategoryToDelete(null),
    });
  };
  const updateDraft = (updatedDraft: CategoryDraft) => {
    if (dialogState?.mode === 'create') {
      createCategoryMutation.reset();
    } else {
      updateCategoryMutation.reset();
    }

    setDialogState((current) =>
      current ? { ...current, draft: updatedDraft } : current,
    );
  };
  const saveDraft = (categoryDraft: CategoryDraft) => {
    const payload: UpdateCategoryRequestDto = {
      name: categoryDraft.name,
      icon: categoryDraft.icon,
      bucketType: categoryDraft.bucketType,
      supportsExpense: categoryDraft.supportsExpense,
      supportsIncome: categoryDraft.supportsIncome,
    };

    if (dialogState?.mode === 'create') {
      createCategoryMutation.mutate(payload, {
        onSuccess: () => setDialogState(null),
      });
    } else if (dialogState?.mode === 'edit') {
      updateCategoryMutation.mutate({
        id: dialogState.id,
        request: payload,
      }, {
        onSuccess: () => setDialogState(null),
      });
    }
  };

  return (
    <main className="v4-feature-page categories-page">
      <FeaturePageHeader
        description="檢視分類及其支援的交易類型。"
        title="分類管理"
      />
      <div className="categories-page__toolbar">
        <p>選擇分類以編輯名稱、圖示、預算歸屬與支援類型。</p>
        <button
          className="categories-page__primary-button"
          onClick={openCreateDialog}
          type="button"
        >
          新增分類
        </button>
      </div>
      <DashboardCard id="category-filters" title="篩選分類">
        <div aria-label="分類類型篩選" className="filter-chip-list" role="group">
          <FilterChip
            label="全部"
            onClick={() => setFilter('all')}
            selected={filter === 'all'}
          />
          <FilterChip
            label="支援支出"
            onClick={() => setFilter('expense')}
            selected={filter === 'expense'}
          />
          <FilterChip
            label="支援收入"
            onClick={() => setFilter('income')}
            selected={filter === 'income'}
          />
        </div>
        <div className="categories-page__controls">
          <label className="categories-page__search">
            <span>搜尋分類名稱</span>
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="輸入分類名稱"
              type="search"
              value={search}
            />
          </label>
          <label className="categories-page__sort">
            <span>排序</span>
            <select
              aria-label="分類排序"
              onChange={(event) => setSort(event.target.value as CategorySort)}
              value={sort}
            >
              <option value="default">原排序</option>
              <option value="usageCount">本期使用次數（由多至少）</option>
            </select>
          </label>
        </div>
      </DashboardCard>
      <DashboardCard id="category-list" title="分類清單">
        {setDefaultCategoryMutation.error && (
          <p className="categories-page__notice" role="alert">
            {setDefaultCategoryMutation.error.detail}
          </p>
        )}
        {categoriesQuery.isPending && (
          <p role="status">正在載入分類資料…</p>
        )}
        {categoriesQuery.isError && (
          <div role="alert">
            <p>{errorMessage}</p>
            <button
              disabled={categoriesQuery.isFetching}
              onClick={() => void categoriesQuery.refetch()}
              type="button"
            >
              重試
            </button>
          </div>
        )}
        {categoriesQuery.isSuccess && visibleCategories.length === 0 && (
          <p role="status">
            {categories.length === 0
              ? '目前沒有分類。'
              : '沒有符合篩選或搜尋條件的分類。'}
          </p>
        )}
        {visibleCategories.length > 0 && (
          <ul className="categories-page__list">
            {visibleCategories.map((category) => (
              <li className="categories-page__item" key={category.id}>
                <div className="categories-page__item-heading">
                  <strong className="categories-page__name">
                    <span aria-hidden="true">{category.icon}</span>
                    {category.name}
                    {category.id === defaultCategoryId && (
                      <small>［預設支出分類］</small>
                    )}
                  </strong>
                  <div className="categories-page__item-actions">
                    {preferenceQuery.isSuccess
                      && (category.supportsExpense
                        || category.id === defaultCategoryId) && (
                      <button
                        className="categories-page__secondary-button"
                        disabled={setDefaultCategoryMutation.isPending}
                        onClick={() => setDefaultCategoryMutation.mutate(
                          category.id === defaultCategoryId ? null : category.id,
                        )}
                        type="button"
                      >
                        {category.id === defaultCategoryId ? '取消預設' : '設為預設'}
                      </button>
                    )}
                    <button
                      className="categories-page__secondary-button"
                      onClick={() => openEditDialog(category)}
                      type="button"
                    >
                      編輯
                    </button>
                    <button
                      aria-label={`刪除${category.name}`}
                      className="categories-page__danger-button"
                      onClick={() => openDeleteConfirmation(category)}
                      type="button"
                    >
                      刪除
                    </button>
                  </div>
                </div>
                <p>
                  支援類型：<span>{getSupportedTransactionTypes(category)}</span>
                </p>
                <p>
                  預算歸屬：
                  <span>{bucketTypeLabels[category.bucketTypeName] ?? '未識別'}</span>
                  {getLimitText(category.id)}
                </p>
                <p>本期使用次數：<span>{category.usageCount} 筆</span></p>
              </li>
            ))}
          </ul>
        )}
      </DashboardCard>
      {dialogState && (
        <CategoryDialog
          draft={dialogState.draft}
          isSaving={
            dialogState.mode === 'create'
              ? createCategoryMutation.isPending
              : updateCategoryMutation.isPending
          }
          mode={dialogState.mode}
          onClose={closeDialog}
          onDraftChange={updateDraft}
          onSave={saveDraft}
          saveError={
            dialogState.mode === 'create'
              ? createCategoryMutation.error?.detail ?? null
              : updateCategoryMutation.error?.detail ?? null
          }
        />
      )}
      {categoryToDelete && (
        <CategoryDeleteDialog
          categoryName={categoryToDelete.name}
          error={deleteCategoryMutation.error?.detail ?? null}
          isDeleting={deleteCategoryMutation.isPending}
          onCancel={closeDeleteConfirmation}
          onConfirm={confirmDelete}
        />
      )}
    </main>
  );
}

function getSupportedTransactionTypes(category: V4CategoryReadViewModel): string {
  if (category.supportsExpense && category.supportsIncome) {
    return '支出 + 收入';
  }

  if (category.supportsExpense) {
    return '支出';
  }

  if (category.supportsIncome) {
    return '收入';
  }

  return '未設定';
}

interface CategoryDialogProps {
  mode: 'create' | 'edit';
  draft: CategoryDraft;
  isSaving: boolean;
  onClose: () => void;
  onDraftChange: (draft: CategoryDraft) => void;
  onSave: (draft: CategoryDraft) => void;
  saveError: string | null;
}

function CategoryDialog({
  mode,
  draft,
  isSaving,
  onClose,
  onDraftChange,
  onSave,
  saveError,
}: CategoryDialogProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const updateDraft = (updatedDraft: CategoryDraft) => {
    setValidationError(null);
    onDraftChange(updatedDraft);
  };
  const handleSave = () => {
    if (!draft.name.trim()) {
      setValidationError('請輸入分類名稱。');
      return;
    }

    if (!draft.supportsExpense && !draft.supportsIncome) {
      setValidationError('至少選擇一種支援的交易類型。');
      return;
    }

    setValidationError(null);
    onSave({ ...draft, name: draft.name.trim() });
  };

  return (
    <div
      className="categories-dialog-backdrop"
      onClick={() => {
        if (!isSaving) {
          onClose();
        }
      }}
      role="presentation"
    >
      <section
        aria-labelledby="category-dialog-title"
        aria-modal="true"
        className="categories-dialog"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            if (!isSaving) {
              onClose();
            }
            return;
          }

          if (event.key === 'Tab') {
            const focusableElements = event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not(:disabled), input:not(:disabled), select:not(:disabled)',
            );
            const firstElement = focusableElements.item(0);
            const lastElement = focusableElements.item(focusableElements.length - 1);

            if (
              event.shiftKey
              && document.activeElement === firstElement
              && lastElement
            ) {
              event.preventDefault();
              lastElement.focus();
            } else if (
              !event.shiftKey
              && document.activeElement === lastElement
              && firstElement
            ) {
              event.preventDefault();
              firstElement.focus();
            }
          }
        }}
        role="dialog"
      >
        <div className="categories-dialog__heading">
          <h2 id="category-dialog-title">
            {mode === 'create' ? '新增分類' : '編輯分類'}
          </h2>
          <button
            aria-label="關閉分類視窗"
            className="categories-page__secondary-button"
            disabled={isSaving}
            onClick={onClose}
            type="button"
          >
            關閉
          </button>
        </div>
        <label className="categories-dialog__field">
          <span>圖示</span>
          <select
            disabled={isSaving}
            onChange={(event) =>
              updateDraft({ ...draft, icon: event.target.value })
            }
            value={draft.icon}
          >
            {categoryIcons.map((icon) => (
              <option key={icon} value={icon}>{icon}</option>
            ))}
          </select>
        </label>
        <label className="categories-dialog__field">
          <span>分類名稱</span>
          <input
            autoFocus
            disabled={isSaving}
            maxLength={50}
            onChange={(event) =>
              updateDraft({ ...draft, name: event.target.value })
            }
            placeholder="例如：餐飲、交通、薪資"
            value={draft.name}
          />
        </label>
        <label className="categories-dialog__field">
          <span>預算歸屬</span>
          <select
            disabled={isSaving}
            onChange={(event) => {
              const selectedOption = bucketTypeOptions.find(
                (option) => String(option.value) === event.target.value,
              );
              if (selectedOption) {
                updateDraft({ ...draft, bucketType: selectedOption.value });
              }
            }}
            value={draft.bucketType}
          >
            {bucketTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="categories-dialog__types">
          <legend>可使用的交易類型</legend>
          <label>
            <input
              checked={draft.supportsExpense}
              disabled={isSaving}
              onChange={(event) =>
                updateDraft({ ...draft, supportsExpense: event.target.checked })
              }
              type="checkbox"
            />
            支出
          </label>
          <label>
            <input
              checked={draft.supportsIncome}
              disabled={isSaving}
              onChange={(event) =>
                updateDraft({ ...draft, supportsIncome: event.target.checked })
              }
              type="checkbox"
            />
            收入
          </label>
          <p>同一分類可同時用於收入與支出。</p>
        </fieldset>
        {validationError && (
          <p className="categories-page__notice" role="alert">
            {validationError}
          </p>
        )}
        {saveError && (
          <p className="categories-page__notice" role="alert">
            {saveError}
          </p>
        )}
        <div className="categories-dialog__actions">
          <button
            className="categories-page__secondary-button"
            disabled={isSaving}
            onClick={onClose}
            type="button"
          >
            取消
          </button>
          <button
            className="categories-page__primary-button"
            disabled={isSaving}
            onClick={handleSave}
            type="button"
          >
            {isSaving
              ? '儲存中…'
              : mode === 'create'
                ? '建立分類'
                : '儲存變更'}
          </button>
        </div>
      </section>
    </div>
  );
}

interface CategoryDeleteDialogProps {
  categoryName: string;
  error: string | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function CategoryDeleteDialog({
  categoryName,
  error,
  isDeleting,
  onCancel,
  onConfirm,
}: CategoryDeleteDialogProps) {
  return (
    <div
      className="categories-dialog-backdrop"
      onClick={() => {
        if (!isDeleting) {
          onCancel();
        }
      }}
      role="presentation"
    >
      <section
        aria-describedby="category-delete-dialog-description"
        aria-labelledby="category-delete-dialog-title"
        aria-modal="true"
        className="categories-dialog"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            if (!isDeleting) {
              onCancel();
            }
            return;
          }

          if (event.key === 'Tab') {
            const focusableElements = event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not(:disabled)',
            );
            const firstElement = focusableElements.item(0);
            const lastElement = focusableElements.item(focusableElements.length - 1);

            if (
              event.shiftKey
              && document.activeElement === firstElement
              && lastElement
            ) {
              event.preventDefault();
              lastElement.focus();
            } else if (
              !event.shiftKey
              && document.activeElement === lastElement
              && firstElement
            ) {
              event.preventDefault();
              firstElement.focus();
            }
          }
        }}
        role="dialog"
      >
        <div className="categories-dialog__heading">
          <h2 id="category-delete-dialog-title">刪除分類</h2>
        </div>
        <p id="category-delete-dialog-description">
          確定要刪除「{categoryName}」嗎？此操作無法復原。
        </p>
        {error && (
          <p className="categories-page__notice" role="alert">
            {error}
          </p>
        )}
        {isDeleting && (
          <p role="status">正在刪除分類…</p>
        )}
        <div className="categories-dialog__actions">
          <button
            autoFocus
            className="categories-page__secondary-button"
            disabled={isDeleting}
            onClick={onCancel}
            type="button"
          >
            取消
          </button>
          <button
            className="categories-page__danger-button"
            disabled={isDeleting}
            onClick={onConfirm}
            type="button"
          >
            {isDeleting ? '刪除中…' : '確認刪除'}
          </button>
        </div>
      </section>
    </div>
  );
}
