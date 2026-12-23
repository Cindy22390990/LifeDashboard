import { useState, type FormEvent, type MouseEvent } from 'react';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { CommitmentType } from '../../../../domain/FixedCommitment';
import type { CreateFixedCommitmentRequestDto } from '../../../../api/dashboard-v4/dto/fixedCommitmentMutationDto';
import { useFixedCommitmentsReadQuery } from '../../../../hooks/dashboardV4/useFixedCommitmentsReadQuery';
import { useCreateFixedCommitmentMutation } from '../../../../hooks/dashboardV4/useCreateFixedCommitmentMutation';
import { useUpdateFixedCommitmentMutation } from '../../../../hooks/dashboardV4/useUpdateFixedCommitmentMutation';
import { useDeleteFixedCommitmentMutation } from '../../../../hooks/dashboardV4/useDeleteFixedCommitmentMutation';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useSetFixedCommitmentPaidMutation } from '../../../../hooks/dashboardV4/useSetFixedCommitmentPaidMutation';
import { useFixedCommitmentSummaryQuery } from '../../../../hooks/dashboardV4/useFixedCommitmentSummaryQuery';
import type { FixedCommitmentReadDto } from '../../../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import './FixedCommitmentsPage.css';

const commitmentTypeLabels: Record<FixedCommitmentReadDto['commitmentType'], string> = {
  1: '租金',
  2: '保險',
  3: '分期',
  4: '家庭支援',
};

const commitmentTypeOptions = [
  { value: CommitmentType.Rent, label: '租金' },
  { value: CommitmentType.Insurance, label: '保險' },
  { value: CommitmentType.Installment, label: '分期' },
  { value: CommitmentType.FamilySupport, label: '家庭支援' },
];

interface CreateFormDraft {
  name: string;
  monthlyAmount: string;
  commitmentType: FixedCommitmentReadDto['commitmentType'];
  startMonth: string;
  endMonth: string;
  dueDay: string;
  accountId: string;
}

type FixedCommitmentDialogState =
  | { mode: 'create' }
  | { mode: 'edit'; commitment: FixedCommitmentReadDto };

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getToday() {
  return `${getCurrentMonth()}-${String(new Date().getDate()).padStart(2, '0')}`;
}

function getPendingLabel(dueDay: number | null) {
  if (dueDay === null) return '待扣款';
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const days = Math.min(dueDay, lastDay) - now.getDate();
  if (days < 0) return `待扣款（已逾期 ${-days} 天）`;
  if (days === 0) return '待扣款（今天到期）';
  if (days === 1) return '待扣款（明天到期）';
  return '待扣款';
}

function formatAmount(amount: number) {
  return `$${amount.toLocaleString('zh-TW', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function FixedCommitmentsPage() {
  const currentMonth = getCurrentMonth();
  const commitmentsQuery = useFixedCommitmentsReadQuery();
  const summaryQuery = useFixedCommitmentSummaryQuery(currentMonth);
  const createMutation = useCreateFixedCommitmentMutation();
  const updateMutation = useUpdateFixedCommitmentMutation();
  const deleteMutation = useDeleteFixedCommitmentMutation();
  const paidMutation = useSetFixedCommitmentPaidMutation();
  const accountsQuery = useAccountsReadQuery();
  const accounts = accountsQuery.data?.items ?? [];
  const summaryItems = new Map(
    summaryQuery.data?.items.map((item) => [item.id, item]),
  );
  // 本月生效的排前面，再依到期日排序；未設定到期日的排最後。
  const commitments = [...(commitmentsQuery.data ?? [])].sort((left, right) =>
    Number(summaryItems.has(right.id)) - Number(summaryItems.has(left.id))
    || (left.dueDay ?? 32) - (right.dueDay ?? 32));
  const [dialogState, setDialogState] =
    useState<FixedCommitmentDialogState | null>(null);
  const [draft, setDraft] = useState<CreateFormDraft | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [commitmentToDelete, setCommitmentToDelete] =
    useState<FixedCommitmentReadDto | null>(null);
  const isPending = dialogState?.mode === 'edit'
    ? updateMutation.isPending
    : createMutation.isPending;
  const mutationError = dialogState?.mode === 'edit'
    ? updateMutation.error
    : createMutation.error;

  const openCreateDialog = () => {
    createMutation.reset();
    updateMutation.reset();
    setValidationError(null);
    setDraft({
      name: '',
      monthlyAmount: '',
      commitmentType: CommitmentType.Rent,
      startMonth: getCurrentMonth(),
      endMonth: '',
      dueDay: '',
      accountId: '',
    });
    setDialogState({ mode: 'create' });
  };

  const openEditDialog = (commitment: FixedCommitmentReadDto) => {
    createMutation.reset();
    updateMutation.reset();
    setValidationError(null);
    setDraft({
      name: commitment.name,
      monthlyAmount: String(commitment.monthlyAmount),
      commitmentType: commitment.commitmentType,
      startMonth: commitment.startMonth.slice(0, 7),
      endMonth: commitment.endMonth?.slice(0, 7) ?? '',
      dueDay: commitment.dueDay === null ? '' : String(commitment.dueDay),
      accountId: commitment.accountId ?? '',
    });
    setDialogState({ mode: 'edit', commitment });
  };

  const closeDialog = () => {
    if (isPending) return;
    setDialogState(null);
    setDraft(null);
    setValidationError(null);
    createMutation.reset();
    updateMutation.reset();
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      closeDialog();
    }
  };

  const updateDraft = (changes: Partial<CreateFormDraft>) => {
    setValidationError(null);
    if (dialogState?.mode === 'edit') {
      updateMutation.reset();
    } else {
      createMutation.reset();
    }
    setDraft((current) => current ? { ...current, ...changes } : current);
  };

  const closeAfterSuccess = () => {
    setDialogState(null);
    setDraft(null);
    setValidationError(null);
  };

  const openDeleteConfirmation = (commitment: FixedCommitmentReadDto) => {
    deleteMutation.reset();
    setCommitmentToDelete(commitment);
  };

  const closeDeleteConfirmation = () => {
    if (deleteMutation.isPending) return;
    setCommitmentToDelete(null);
    deleteMutation.reset();
  };

  const handleDeleteBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      closeDeleteConfirmation();
    }
  };

  const confirmDelete = () => {
    if (!commitmentToDelete) return;
    deleteMutation.mutate(commitmentToDelete.id, {
      onSuccess: () => setCommitmentToDelete(null),
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft || !dialogState) return;

    const name = draft.name.trim();
    const monthlyAmount = Number(draft.monthlyAmount);
    if (!name) {
      setValidationError('請輸入固定支出名稱。');
      return;
    }

    if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) {
      setValidationError('每月金額必須大於 0。');
      return;
    }

    if (draft.endMonth && draft.endMonth < draft.startMonth) {
      setValidationError('結束月份不可早於開始月份。');
      return;
    }

    const dueDay = draft.dueDay ? Number(draft.dueDay) : null;
    if (dueDay !== null && (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31)) {
      setValidationError('到期日必須介於 1 到 31。');
      return;
    }

    setValidationError(null);
    const request: CreateFixedCommitmentRequestDto = {
      name,
      monthlyAmount,
      commitmentType: draft.commitmentType,
      startMonth: `${draft.startMonth}-01`,
      endMonth: draft.endMonth ? `${draft.endMonth}-01` : null,
      dueDay,
      accountId: draft.accountId || null,
    };

    if (dialogState.mode === 'create') {
      createMutation.mutate(request, { onSuccess: closeAfterSuccess });
    } else {
      updateMutation.mutate(
        { id: dialogState.commitment.id, request },
        { onSuccess: closeAfterSuccess },
      );
    }
  };

  return (
    <main className="v4-feature-page fixed-commitments-page">
      <FeaturePageHeader
        description="管理每月固定支出，並標記本月是否已繳納。"
        title="固定支出"
      />
      <DashboardCard id="fixed-commitments-summary" title="本月固定支出">
        {summaryQuery.isPending && <p role="status">正在載入本月固定支出…</p>}
        {summaryQuery.isError && (
          <p role="alert">
            {summaryQuery.error.detail || '無法載入本月固定支出，請稍後再試。'}
          </p>
        )}
        {summaryQuery.isSuccess && (
          <dl className="fixed-commitments-page__summary">
            <div>
              <dt>本月固定總額</dt>
              <dd>{formatAmount(summaryQuery.data.totalAmount)}</dd>
            </div>
            <div>
              <dt>已繳納（{summaryQuery.data.paidCount}）</dt>
              <dd>{formatAmount(summaryQuery.data.paidAmount)}</dd>
            </div>
            <div>
              <dt>待扣款（{summaryQuery.data.pendingCount}）</dt>
              <dd>{formatAmount(summaryQuery.data.pendingAmount)}</dd>
            </div>
          </dl>
        )}
      </DashboardCard>
      <div className="fixed-commitments-page__toolbar">
        <button
          className="fixed-commitments-page__create-button"
          onClick={openCreateDialog}
          type="button"
        >
          ＋ 新增固定支出
        </button>
      </div>
      <DashboardCard id="fixed-commitments-list" title="固定支出清單">
        {paidMutation.error && (
          <p className="fixed-commitments-dialog__error" role="alert">
            {paidMutation.error.detail || '無法更新繳納狀態，請稍後再試。'}
          </p>
        )}
        {commitmentsQuery.isPending && (
          <p role="status">正在載入固定支出…</p>
        )}
        {commitmentsQuery.isError && (
          <p role="alert">
            {commitmentsQuery.error.detail || '無法載入固定支出，請稍後再試。'}
          </p>
        )}
        {commitmentsQuery.isSuccess && commitments.length === 0 && (
          <p role="status">目前沒有固定支出。</p>
        )}
        {commitments.length > 0 && (
          <ul className="fixed-commitments-page__list">
            {commitments.map((commitment) => {
              // 只有本月生效的項目才會出現在摘要中，也才能標記繳納。
              const monthItem = summaryItems.get(commitment.id);
              const isPaid = monthItem?.isPaid ?? false;
              const accountName = accounts.find(
                (account) => account.id === commitment.accountId,
              )?.name;
              return (
                <li className="fixed-commitments-page__item" key={commitment.id}>
                  <input
                    aria-label={`${commitment.name} 本月已繳納`}
                    checked={isPaid}
                    disabled={
                      !monthItem
                      || paidMutation.isPending
                      || (!isPaid && !commitment.accountId)
                    }
                    onChange={(event) => paidMutation.mutate({
                      id: commitment.id,
                      paid: event.target.checked,
                      date: getToday(),
                    })}
                    type="checkbox"
                  />
                  <div className="fixed-commitments-page__item-content">
                    <h3>{commitment.name}</h3>
                    <p>
                      {commitment.accountId
                        ? accountName ?? '帳戶已停用'
                        : '未設定扣款帳戶'}
                      {' · '}
                      {monthItem
                        ? isPaid
                          ? '已繳納'
                          : getPendingLabel(commitment.dueDay)
                        : '本月未生效'}
                    </p>
                    <p>
                      {commitmentTypeLabels[commitment.commitmentType]}
                      {' · '}
                      {commitment.startMonth.slice(0, 7)}
                      {commitment.endMonth
                        ? ` 至 ${commitment.endMonth.slice(0, 7)}`
                        : ' 起'}
                    </p>
                    {monthItem && !isPaid && !commitment.accountId && (
                      <p className="fixed-commitments-page__hint">
                        請先按「編輯」選擇扣款帳戶，才能標記已繳納。
                      </p>
                    )}
                  </div>
                  <div className="fixed-commitments-page__item-amount">
                    <strong>{formatAmount(commitment.monthlyAmount)}</strong>
                    <span>
                      {commitment.dueDay === null
                        ? '未設定到期日'
                        : `每月 ${commitment.dueDay} 日`}
                    </span>
                  </div>
                  <div className="fixed-commitments-page__item-actions">
                    <button
                      className="fixed-commitments-page__edit-button"
                      onClick={() => openEditDialog(commitment)}
                      type="button"
                    >
                      編輯
                    </button>
                    <button
                      className="fixed-commitments-page__delete-button"
                      onClick={() => openDeleteConfirmation(commitment)}
                      type="button"
                    >
                      刪除
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </DashboardCard>
      {dialogState && draft && (
        <div
          className="fixed-commitments-dialog-backdrop"
          onMouseDown={handleBackdropClick}
          role="presentation"
        >
          <section
            aria-labelledby="fixed-commitments-dialog-title"
            aria-modal="true"
            className="fixed-commitments-dialog"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                closeDialog();
              }
            }}
            role="dialog"
          >
            <div className="fixed-commitments-dialog__heading">
              <h2 id="fixed-commitments-dialog-title">
                {dialogState.mode === 'create' ? '新增固定支出' : '編輯固定支出'}
              </h2>
              <button
                aria-label="關閉固定支出視窗"
                disabled={isPending}
                onClick={closeDialog}
                type="button"
              >
                ×
              </button>
            </div>
            <form
              className="fixed-commitments-dialog__form"
              onSubmit={handleSubmit}
            >
              <label>
                名稱
                <input
                  autoFocus
                  disabled={isPending}
                  name="name"
                  onChange={(event) => updateDraft({ name: event.target.value })}
                  required
                  value={draft.name}
                />
              </label>
              <label>
                每月金額
                <input
                  disabled={isPending}
                  min="0"
                  name="monthlyAmount"
                  onChange={(event) =>
                    updateDraft({ monthlyAmount: event.target.value })
                  }
                  required
                  step="any"
                  type="number"
                  value={draft.monthlyAmount}
                />
              </label>
              <label>
                到期日（選填）
                <input
                  disabled={isPending}
                  max="31"
                  min="1"
                  name="dueDay"
                  onChange={(event) => updateDraft({ dueDay: event.target.value })}
                  step="1"
                  type="number"
                  value={draft.dueDay}
                />
              </label>
              <label>
                扣款帳戶（標記已繳納時從此帳戶扣款）
                <select
                  disabled={isPending || accountsQuery.isPending}
                  name="accountId"
                  onChange={(event) => updateDraft({ accountId: event.target.value })}
                  value={draft.accountId}
                >
                  <option value="">未設定</option>
                  {draft.accountId
                    && !accounts.some((account) => account.id === draft.accountId) && (
                    <option value={draft.accountId}>
                      {accountsQuery.isPending ? '載入中…' : '帳戶已停用'}
                    </option>
                  )}
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                類型
                <select
                  disabled={isPending}
                  name="commitmentType"
                  onChange={(event) => {
                    const option = commitmentTypeOptions.find(
                      (item) => String(item.value) === event.target.value,
                    );
                    if (option) {
                      updateDraft({ commitmentType: option.value });
                    }
                  }}
                  value={draft.commitmentType}
                >
                  {commitmentTypeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                開始月份
                <input
                  disabled={isPending}
                  name="startMonth"
                  onChange={(event) => updateDraft({ startMonth: event.target.value })}
                  required
                  type="month"
                  value={draft.startMonth}
                />
              </label>
              <label>
                結束月份（選填）
                <input
                  disabled={isPending}
                  name="endMonth"
                  onChange={(event) => updateDraft({ endMonth: event.target.value })}
                  type="month"
                  value={draft.endMonth}
                />
              </label>
              {(validationError || mutationError) && (
                <p className="fixed-commitments-dialog__error" role="alert">
                  {(validationError ?? mutationError?.detail) ||
                    '無法儲存固定支出，請稍後再試。'}
                </p>
              )}
              <div className="fixed-commitments-dialog__actions">
                <button
                  disabled={isPending}
                  onClick={closeDialog}
                  type="button"
                >
                  取消
                </button>
                <button disabled={isPending} type="submit">
                  {isPending
                    ? dialogState.mode === 'create' ? '建立中…' : '儲存中…'
                    : dialogState.mode === 'create' ? '建立固定支出' : '儲存變更'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {commitmentToDelete && (
        <div
          className="fixed-commitments-dialog-backdrop"
          onMouseDown={handleDeleteBackdropClick}
          role="presentation"
        >
          <section
            aria-describedby="fixed-commitments-delete-description"
            aria-labelledby="fixed-commitments-delete-title"
            aria-modal="true"
            className="fixed-commitments-dialog"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                closeDeleteConfirmation();
              }
            }}
            role="dialog"
          >
            <div className="fixed-commitments-dialog__heading">
              <h2 id="fixed-commitments-delete-title">刪除固定支出</h2>
            </div>
            <p id="fixed-commitments-delete-description">
              確定要刪除「{commitmentToDelete.name}」嗎？此操作無法復原。
            </p>
            {deleteMutation.error && (
              <p className="fixed-commitments-dialog__error" role="alert">
                {deleteMutation.error.detail ||
                  '無法刪除固定支出，請稍後再試。'}
              </p>
            )}
            <div className="fixed-commitments-dialog__actions">
              <button
                disabled={deleteMutation.isPending}
                onClick={closeDeleteConfirmation}
                type="button"
              >
                取消
              </button>
              <button
                disabled={deleteMutation.isPending}
                onClick={confirmDelete}
                type="button"
              >
                {deleteMutation.isPending ? '正在刪除…' : '確認刪除'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
