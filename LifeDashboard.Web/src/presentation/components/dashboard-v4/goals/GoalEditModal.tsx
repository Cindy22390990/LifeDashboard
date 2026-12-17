import { useState, type FormEvent } from 'react';
import type { UpdateGoalRequestDto } from '../../../../api/dashboard-v4/dto/goalsMutationDto';
import {
  GoalTier,
  GoalType,
  type IGoal,
} from '../../../../domain/Goal';

interface GoalEditModalProps {
  goal: IGoal;
  error: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (request: UpdateGoalRequestDto) => Promise<void>;
}

const tierOptions = [
  { value: GoalTier.Tier1_Safety, label: '安全預備金' },
  { value: GoalTier.Tier2_Burden, label: '中期負擔 / 大額目標' },
  { value: GoalTier.Tier3_Dream, label: '夢想目標' },
] as const;

const goalTypeOptions = [
  { value: GoalType.Saving, label: '純存錢目標' },
  { value: GoalType.Purchase, label: '購物願望' },
] as const;

export function GoalEditModal({
  goal,
  error,
  isSubmitting,
  onClose,
  onSubmit,
}: GoalEditModalProps) {
  const [name, setName] = useState(goal.name);
  const [targetAmount, setTargetAmount] = useState(String(goal.targetAmount));
  const [targetMonth, setTargetMonth] = useState(goal.targetMonth?.slice(0, 7) ?? '');
  const [tier, setTier] = useState<GoalTier>(goal.tier);
  const [goalType, setGoalType] = useState<GoalType>(goal.goalType);
  const [note, setNote] = useState(goal.note);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const parsedAmount = Number(targetAmount);
    if (!name.trim()) {
      setFormError('請輸入目標名稱。');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('目標金額必須大於 0。');
      return;
    }

    setFormError(null);
    await onSubmit({
      name: name.trim(),
      targetAmount: parsedAmount,
      tier,
      goalType,
      note: note.trim(),
      targetMonth: targetMonth ? `${targetMonth}-01` : null,
    });
  };

  return (
    <div
      className="goals-page__modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        aria-labelledby="goal-edit-title"
        aria-modal="true"
        className="goals-page__modal"
        role="dialog"
      >
        <div className="goals-page__modal-heading">
          <h2 id="goal-edit-title">編輯目標</h2>
          <button
            aria-label="關閉"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        <form
          className="goals-page__form"
          onSubmit={(event) => void handleSubmit(event)}
        >
          <label htmlFor="goal-edit-name">目標名稱</label>
          <input
            autoFocus
            id="goal-edit-name"
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
            disabled={isSubmitting}
          />
          <label htmlFor="goal-edit-target-amount">目標金額</label>
          <input
            id="goal-edit-target-amount"
            min="0.01"
            onChange={(event) => setTargetAmount(event.target.value)}
            required
            step="0.01"
            type="number"
            value={targetAmount}
            disabled={isSubmitting}
          />
          <label htmlFor="goal-edit-target-month">目標月份</label>
          <input
            id="goal-edit-target-month"
            onChange={(event) => setTargetMonth(event.target.value)}
            type="month"
            value={targetMonth}
            disabled={isSubmitting}
          />
          <label htmlFor="goal-edit-tier">目標層級</label>
          <select
            id="goal-edit-tier"
            onChange={(event) => {
              const selected = tierOptions.find(
                (option) => String(option.value) === event.target.value,
              );
              if (selected) {
                setTier(selected.value);
              }
            }}
            value={tier}
            disabled={isSubmitting}
          >
            {tierOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <label htmlFor="goal-edit-type">目標類型</label>
          <select
            id="goal-edit-type"
            onChange={(event) => {
              const selected = goalTypeOptions.find(
                (option) => String(option.value) === event.target.value,
              );
              if (selected) {
                setGoalType(selected.value);
              }
            }}
            value={goalType}
            disabled={isSubmitting}
          >
            {goalTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <label htmlFor="goal-edit-note">備註</label>
          <textarea
            id="goal-edit-note"
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            value={note}
            disabled={isSubmitting}
          />
          {(formError || error) && (
            <p className="goals-page__error" role="alert">
              {formError ?? error}
            </p>
          )}
          <div className="goals-page__modal-actions">
            <button disabled={isSubmitting} onClick={onClose} type="button">
              取消
            </button>
            <button disabled={isSubmitting} type="submit">
              {isSubmitting ? '儲存中…' : '儲存變更'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
