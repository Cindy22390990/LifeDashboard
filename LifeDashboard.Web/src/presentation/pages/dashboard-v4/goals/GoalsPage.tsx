import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import type {
  GoalPurchaseRequestDto,
  UpdateGoalRequestDto,
} from '../../../../api/dashboard-v4/dto/goalsMutationDto';
import type { GoalReadDto } from '../../../../api/dashboard-v4/dto/goalsReadDto';
import type { IAccount } from '../../../../domain/Account';
import {
  GoalStatus,
  GoalTier,
  GoalType,
  type IGoal,
  type IGoalDepositRequest,
  type IGoalPayload,
} from '../../../../domain/Goal';
import { AccountRepository } from '../../../../infrastructure/api/AccountRepository';
import { useCreateGoalMutation } from '../../../../hooks/dashboardV4/useCreateGoalMutation';
import { useDeleteGoalMutation } from '../../../../hooks/dashboardV4/useDeleteGoalMutation';
import { useDepositGoalMutation } from '../../../../hooks/dashboardV4/useDepositGoalMutation';
import { usePurchaseGoalMutation } from '../../../../hooks/dashboardV4/usePurchaseGoalMutation';
import { useUpdateGoalMutation } from '../../../../hooks/dashboardV4/useUpdateGoalMutation';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useCategoriesReadQuery } from '../../../../hooks/dashboardV4/useCategoriesReadQuery';
import { useGoalsReadQuery } from '../../../../hooks/dashboardV4/useGoalsReadQuery';
import GoalDepositModal from '../../../components/GoalDepositModal';
import { GoalCreateModal } from '../../../components/dashboard-v4/goals/GoalCreateModal';
import { GoalEditModal } from '../../../components/dashboard-v4/goals/GoalEditModal';
import { GoalPurchaseModal } from '../../../components/dashboard-v4/goals/GoalPurchaseModal';
import type {
  V4AccountsReadViewModel,
  V4CategoryReadViewModel,
} from '../../../../mappers/dashboardV4';
import './GoalsPage.css';

const goalTiers = [
  { value: GoalTier.Tier1_Safety, label: '安全預備金' },
  { value: GoalTier.Tier2_Burden, label: '中期負擔 / 大額目標' },
  { value: GoalTier.Tier3_Dream, label: '夢想目標' },
] as const;

const EMPTY_GOALS: GoalReadDto[] = [];
const EMPTY_ACCOUNTS: V4AccountsReadViewModel['items'] = [];
const EMPTY_CATEGORIES: V4CategoryReadViewModel[] = [];

function formatAmount(amount: number): string {
  return `$${amount.toLocaleString('zh-TW', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatTargetMonth(targetMonth?: string | null): string | null {
  if (!targetMonth) {
    return null;
  }

  const [year, month] = targetMonth.split('-');
  return year && month ? `${year}/${month}` : null;
}

function getProgress(goal: IGoal): number {
  if (goal.targetAmount <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, (goal.currentAmount / goal.targetAmount) * 100));
}

function getGoalTypeName(goalType: GoalType): string {
  switch (goalType) {
    case GoalType.Saving:
      return '純存錢目標';
    case GoalType.Purchase:
      return '購物願望';
    default:
      return '未知類型';
  }
}

function getGoalTierName(tier: IGoal['tier']): string {
  return goalTiers.find((item) => item.value === tier)?.label ?? '其他目標';
}

function getGoalStatusName(status: GoalStatus): string {
  switch (status) {
    case GoalStatus.Active:
      return '進行中';
    case GoalStatus.Completed:
      return '已完成';
    default:
      return '未知狀態';
  }
}

function getAccountErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; Message?: string }>(error)) {
    return error.response?.data?.message
      ?? error.response?.data?.Message
      ?? '無法載入帳戶資料，請稍後再試。';
  }

  return '載入帳戶資料時發生未預期錯誤。';
}

export function GoalsPage() {
  const createGoalMutation = useCreateGoalMutation();
  const deleteGoalMutation = useDeleteGoalMutation();
  const depositGoalMutation = useDepositGoalMutation();
  const purchaseGoalMutation = usePurchaseGoalMutation();
  const updateGoalMutation = useUpdateGoalMutation();
  const purchaseAccountsQuery = useAccountsReadQuery();
  const purchaseCategoriesQuery = useCategoriesReadQuery();
  const goalsQuery = useGoalsReadQuery();
  const goals = goalsQuery.data ?? EMPTY_GOALS;
  const isLoading = goalsQuery.isLoading;
  const pageError = goalsQuery.error?.detail ?? null;
  const [accounts, setAccounts] = useState<IAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<IGoal | null>(null);
  const [selectedPurchaseGoal, setSelectedPurchaseGoal] = useState<IGoal | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<GoalReadDto | null>(null);
  const [goalToEdit, setGoalToEdit] = useState<GoalReadDto | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    AccountRepository.getAll()
      .then((result) => {
        if (isCurrent) {
          setAccounts(result);
          setAccountsLoading(false);
        }
      })
      .catch((loadError: unknown) => {
        if (isCurrent) {
          setAccountsError(getAccountErrorMessage(loadError));
          setAccountsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const activeGoalsCount = useMemo(
    () => goals.filter((goal) => goal.status === GoalStatus.Active).length,
    [goals],
  );
  const totalSaved = useMemo(
    () => goals.reduce((total, goal) => total + goal.currentAmount, 0),
    [goals],
  );
  const totalTarget = useMemo(
    () => goals.reduce((total, goal) => total + goal.targetAmount, 0),
    [goals],
  );
  const overallProgress = totalTarget > 0
    ? Math.min(100, Math.max(0, (totalSaved / totalTarget) * 100))
    : 0;

  const handleCreateGoal = async (payload: IGoalPayload) => {
    createGoalMutation.mutate(payload, {
      onSuccess: () => setIsCreateOpen(false),
    });
  };

  const refreshAccounts = async () => {
    setAccountsLoading(true);
    setAccountsError(null);
    try {
      setAccounts(await AccountRepository.getAll());
    } catch (loadError: unknown) {
      setAccountsError(getAccountErrorMessage(loadError));
    } finally {
      setAccountsLoading(false);
    }
  };

  const handleDeposit = async (request: IGoalDepositRequest) => {
    if (!selectedGoal) {
      return;
    }

    depositGoalMutation.mutate(
      { id: selectedGoal.id, request },
      {
        onSuccess: () => {
          setSelectedGoal(null);
          void refreshAccounts();
        },
      },
    );
  };

  const handlePurchase = async (
    request: GoalPurchaseRequestDto,
  ) => {
    if (!selectedPurchaseGoal) {
      return;
    }

    purchaseGoalMutation.mutate(
      { id: selectedPurchaseGoal.id, request },
      {
        onSuccess: () => setSelectedPurchaseGoal(null),
      },
    );
  };

  const handleUpdateGoal = async (request: UpdateGoalRequestDto) => {
    if (!goalToEdit) {
      return;
    }

    updateGoalMutation.mutate(
      { id: goalToEdit.id, request },
      { onSuccess: () => setGoalToEdit(null) },
    );
  };

  const closeDeleteConfirmation = () => {
    deleteGoalMutation.reset();
    setGoalToDelete(null);
  };

  const handleDeleteGoal = () => {
    if (!goalToDelete) {
      return;
    }

    deleteGoalMutation.mutate(goalToDelete.id, {
      onSuccess: () => setGoalToDelete(null),
    });
  };

  return (
    <main className="v4-feature-page goals-page">
      <div className="goals-page__heading">
        <h1>目標</h1>
        <p>追蹤目標進度與累積金額。</p>
      </div>

      {pageError && !isCreateOpen && !selectedGoal && !selectedPurchaseGoal
        && !goalToDelete && !goalToEdit && (
        <p className="goals-page__error" role="alert">{pageError}</p>
      )}
      {accountsError && (
        <p className="goals-page__error" role="alert">{accountsError}</p>
      )}

      <section aria-label="目標摘要" className="goals-page__summary">
        <article className="goals-page__summary-card">
          <span>進行中目標</span>
          <strong>{isLoading && goals.length === 0 ? '—' : `${activeGoalsCount} 個`}</strong>
        </article>
        <article className="goals-page__summary-card">
          <span>目標累計已存 / 總目標金額</span>
          <strong>
            {isLoading && goals.length === 0
              ? '—'
              : `${formatAmount(totalSaved)} / ${formatAmount(totalTarget)}`}
          </strong>
          <span className="goals-page__summary-progress">
            {isLoading && goals.length === 0 ? '—' : `${Math.floor(overallProgress)}% 達成`}
          </span>
        </article>
      </section>

      <div className="goals-page__list-heading">
        <h2>目標清單</h2>
        <button
          className="goals-page__create-button"
          onClick={() => {
            createGoalMutation.reset();
            setIsCreateOpen(true);
          }}
          type="button"
        >
          ＋ 新增目標
        </button>
      </div>

      {isLoading && goals.length === 0 ? (
        <p className="goals-page__empty-state" role="status">目標載入中…</p>
      ) : goals.length === 0 ? (
        <p className="goals-page__empty-state">目前沒有目標。</p>
      ) : (
        <section aria-label="目標清單" className="goals-page__list">
          {goals.map((goal) => {
            const progress = getProgress(goal);
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
            const isCompleted = goal.status === GoalStatus.Completed;
            const targetMonth = formatTargetMonth(goal.targetMonth);

            return (
              <article className="goals-page__goal" key={goal.id}>
                <div className="goals-page__goal-heading">
                  <div>
                    <h3>{goal.name}</h3>
                    <p>{getGoalTierName(goal.tier)} · {getGoalTypeName(goal.goalType)}</p>
                    {targetMonth && <p>目標 {targetMonth}</p>}
                  </div>
                  <span className={isCompleted
                    ? 'goals-page__status goals-page__status--completed'
                    : 'goals-page__status'}
                  >
                    {getGoalStatusName(goal.status)}
                  </span>
                </div>
                <div className="goals-page__amounts">
                  <strong>{formatAmount(goal.currentAmount)} / {formatAmount(goal.targetAmount)}</strong>
                  <span>{Math.floor(progress)}%</span>
                </div>
                <progress
                  aria-label={`${goal.name} 目標進度`}
                  className="goals-page__progress"
                  max={100}
                  value={progress}
                />
                <div className="goals-page__goal-footer">
                  <span>{remaining > 0 ? `還差 ${formatAmount(remaining)}` : '已達成目標'}</span>
                  {goal.status === GoalStatus.Active && (
                    <button
                      disabled={accountsLoading || Boolean(accountsError) || accounts.length < 2}
                      onClick={() => {
                        depositGoalMutation.reset();
                        setSelectedGoal(goal);
                      }}
                      type="button"
                    >
                      ＋ 投入資金
                    </button>
                  )}
                  {goal.goalType === GoalType.Purchase
                    && goal.status === GoalStatus.Active && (
                      <button
                        onClick={() => {
                          purchaseGoalMutation.reset();
                          setSelectedPurchaseGoal(goal);
                        }}
                        type="button"
                      >
                        完成購買
                      </button>
                    )}
                  <button
                    onClick={() => {
                      updateGoalMutation.reset();
                      setGoalToEdit(goal);
                    }}
                    type="button"
                  >
                    編輯
                  </button>
                  {goal.status === GoalStatus.Active && (
                    <button
                      onClick={() => {
                        deleteGoalMutation.reset();
                        setGoalToDelete(goal);
                      }}
                      type="button"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {selectedGoal && (
        <GoalDepositModal
          accounts={accounts}
          error={depositGoalMutation.error?.detail ?? pageError}
          goal={selectedGoal}
          isSubmitting={depositGoalMutation.isPending}
          onClose={() => {
            depositGoalMutation.reset();
            setSelectedGoal(null);
          }}
          onSubmit={handleDeposit}
        />
      )}
      {selectedPurchaseGoal && (
        <GoalPurchaseModal
          accounts={purchaseAccountsQuery.data?.items ?? EMPTY_ACCOUNTS}
          categories={purchaseCategoriesQuery.data ?? EMPTY_CATEGORIES}
          error={
            purchaseGoalMutation.error?.detail
            ?? purchaseAccountsQuery.error?.detail
            ?? purchaseCategoriesQuery.error?.detail
            ?? null
          }
          goal={selectedPurchaseGoal}
          isOpen
          isSubmitting={purchaseGoalMutation.isPending}
          onClose={() => {
            purchaseGoalMutation.reset();
            setSelectedPurchaseGoal(null);
          }}
          onSubmit={handlePurchase}
        />
      )}
      {goalToDelete && (
        <div
          className="goals-page__modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget && !deleteGoalMutation.isPending) {
              closeDeleteConfirmation();
            }
          }}
          role="presentation"
        >
          <section
            aria-describedby="goal-delete-description"
            aria-labelledby="goal-delete-title"
            aria-modal="true"
            className="goals-page__modal"
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !deleteGoalMutation.isPending) {
                closeDeleteConfirmation();
              }
            }}
            role="dialog"
          >
            <div className="goals-page__modal-heading">
              <h2 id="goal-delete-title">Delete Goal?</h2>
            </div>
            <p id="goal-delete-description">This action cannot be undone.</p>
            {deleteGoalMutation.error && (
              <p className="goals-page__error" role="alert">
                {deleteGoalMutation.error.detail}
              </p>
            )}
            <div className="goals-page__modal-actions">
              <button
                disabled={deleteGoalMutation.isPending}
                onClick={closeDeleteConfirmation}
                type="button"
              >
                Cancel
              </button>
              <button
                disabled={deleteGoalMutation.isPending}
                onClick={handleDeleteGoal}
                type="button"
              >
                {deleteGoalMutation.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </section>
        </div>
      )}
      {goalToEdit && (
        <GoalEditModal
          error={updateGoalMutation.error?.detail ?? pageError}
          goal={goalToEdit}
          isSubmitting={updateGoalMutation.isPending}
          onClose={() => {
            updateGoalMutation.reset();
            setGoalToEdit(null);
          }}
          onSubmit={handleUpdateGoal}
        />
      )}
      {isCreateOpen && (
        <GoalCreateModal
          error={createGoalMutation.error?.detail ?? pageError}
          isSubmitting={createGoalMutation.isPending}
          onClose={() => {
            createGoalMutation.reset();
            setIsCreateOpen(false);
          }}
          onSubmit={handleCreateGoal}
        />
      )}
    </main>
  );
}
