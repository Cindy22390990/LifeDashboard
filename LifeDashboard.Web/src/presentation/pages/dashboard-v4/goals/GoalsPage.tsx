import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import type { IAccount } from '../../../../domain/Account';
import {
  GoalStatus,
  GoalTier,
  GoalType,
  type IGoal,
  type IGoalDepositRequest,
  type IGoalPayload,
} from '../../../../domain/Goal';
import { useGoalStore } from '../../../../application/stores/goalStore';
import { AccountRepository } from '../../../../infrastructure/api/AccountRepository';
import GoalDepositModal from '../../../components/GoalDepositModal';
import { GoalCreateModal } from '../../../components/dashboard-v4/goals/GoalCreateModal';
import './GoalsPage.css';

const goalTiers = [
  { value: GoalTier.Tier1_Safety, label: '安全預備金' },
  { value: GoalTier.Tier2_Burden, label: '中期負擔 / 大額目標' },
  { value: GoalTier.Tier3_Dream, label: '夢想目標' },
] as const;

function formatAmount(amount: number): string {
  return `$${amount.toLocaleString('zh-TW', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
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
  const goals = useGoalStore((state) => state.goals);
  const isLoading = useGoalStore((state) => state.isLoading);
  const error = useGoalStore((state) => state.error);
  const fetchGoals = useGoalStore((state) => state.fetchGoals);
  const addGoal = useGoalStore((state) => state.addGoal);
  const depositGoal = useGoalStore((state) => state.depositGoal);
  const [accounts, setAccounts] = useState<IAccount[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState<string | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<IGoal | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void fetchGoals().catch(() => {
      // The store records the error rendered on this page.
    });
  }, [fetchGoals]);

  useEffect(() => {
    let isCurrent = true;
    setAccountsLoading(true);
    setAccountsError(null);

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
    setIsSubmitting(true);
    try {
      await addGoal(payload);
      setIsCreateOpen(false);
    } catch {
      // The store records the error and the dialog displays it.
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeposit = async (request: IGoalDepositRequest) => {
    if (!selectedGoal) {
      return;
    }

    setIsSubmitting(true);
    try {
      await depositGoal(selectedGoal.id, request);
      setSelectedGoal(null);
    } catch {
      // The store records the error and the dialog displays it.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="v4-feature-page goals-page">
      <div className="goals-page__heading">
        <h1>目標</h1>
        <p>追蹤目標進度與累積金額。</p>
      </div>

      {error && !isCreateOpen && !selectedGoal && (
        <p className="goals-page__error" role="alert">{error}</p>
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
          onClick={() => setIsCreateOpen(true)}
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

            return (
              <article className="goals-page__goal" key={goal.id}>
                <div className="goals-page__goal-heading">
                  <div>
                    <h3>{goal.name}</h3>
                    <p>{getGoalTierName(goal.tier)} · {getGoalTypeName(goal.goalType)}</p>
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
                      onClick={() => setSelectedGoal(goal)}
                      type="button"
                    >
                      ＋ 投入資金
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
          error={error}
          goal={selectedGoal}
          isSubmitting={isSubmitting}
          onClose={() => setSelectedGoal(null)}
          onSubmit={handleDeposit}
        />
      )}
      {isCreateOpen && (
        <GoalCreateModal
          error={error}
          isSubmitting={isSubmitting}
          onClose={() => setIsCreateOpen(false)}
          onSubmit={handleCreateGoal}
        />
      )}
    </main>
  );
}
