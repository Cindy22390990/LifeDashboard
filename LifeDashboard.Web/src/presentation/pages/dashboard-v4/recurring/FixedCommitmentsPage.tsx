import { useState, type FormEvent, type MouseEvent } from 'react';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { CommitmentType } from '../../../../domain/FixedCommitment';
import type { CreateFixedCommitmentRequestDto } from '../../../../api/dashboard-v4/dto/fixedCommitmentMutationDto';
import { useFixedCommitmentsReadQuery } from '../../../../hooks/dashboardV4/useFixedCommitmentsReadQuery';
import { useCreateFixedCommitmentMutation } from '../../../../hooks/dashboardV4/useCreateFixedCommitmentMutation';
import { useUpdateFixedCommitmentMutation } from '../../../../hooks/dashboardV4/useUpdateFixedCommitmentMutation';
import { useDeleteFixedCommitmentMutation } from '../../../../hooks/dashboardV4/useDeleteFixedCommitmentMutation';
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
}

type FixedCommitmentDialogState =
  | { mode: 'create' }
  | { mode: 'edit'; commitment: FixedCommitmentReadDto };

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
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
  const commitments = commitmentsQuery.data ?? [];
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
      setValidationError('請輸入固定責任名稱。');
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
        description="檢視目前設定的固定責任。"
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
          <strong>{formatAmount(summaryQuery.data.totalAmount)}</strong>
        )}
      </DashboardCard>
      <div className="fixed-commitments-page__toolbar">
        <button
          className="fixed-commitments-page__create-button"
          onClick={openCreateDialog}
          type="button"
        >
          ＋ 新增固定責任
        </button>
      </div>
      <DashboardCard id="fixed-commitments-list" title="固定責任清單">
        {commitmentsQuery.isPending && (
          <p role="status">正在載入固定責任…</p>
        )}
        {commitmentsQuery.isError && (
          <p role="alert">
            {commitmentsQuery.error.detail || '無法載入固定責任，請稍後再試。'}
          </p>
        )}
        {commitmentsQuery.isSuccess && commitments.length === 0 && (
          <p role="status">目前沒有固定責任。</p>
        )}
        {commitments.length > 0 && (
          <ul>
            {commitments.map((commitment) => (
              <li key={commitment.id}>
                <div className="fixed-commitments-page__item-heading">
                  <h3>{commitment.name}</h3>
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
                <p>每月金額：{commitment.monthlyAmount.toFixed(2)}</p>
                <p>
                  到期日：
                  {commitment.dueDay === null
                    ? '未設定'
                    : `每月 ${commitment.dueDay} 日`}
                </p>
                <p>
                  類型：{commitmentTypeLabels[commitment.commitmentType]}
                </p>
                <p>
                  期間：{commitment.startMonth.slice(0, 7)}
                  {commitment.endMonth
                    ? ` 至 ${commitment.endMonth.slice(0, 7)}`
                    : ' 起，無結束月份'}
                </p>
              </li>
            ))}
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
                {dialogState.mode === 'create' ? '新增固定責任' : '編輯固定責任'}
              </h2>
              <button
                aria-label="關閉固定責任視窗"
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
                    '無法儲存固定責任，請稍後再試。'}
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
                    : dialogState.mode === 'create' ? '建立固定責任' : '儲存變更'}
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
              <h2 id="fixed-commitments-delete-title">刪除固定責任</h2>
            </div>
            <p id="fixed-commitments-delete-description">
              確定要刪除「{commitmentToDelete.name}」嗎？此操作無法復原。
            </p>
            {deleteMutation.error && (
              <p className="fixed-commitments-dialog__error" role="alert">
                {deleteMutation.error.detail ||
                  '無法刪除固定責任，請稍後再試。'}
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
