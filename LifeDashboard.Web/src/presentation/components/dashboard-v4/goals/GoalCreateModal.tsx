import { useState, type FormEvent } from 'react';
import {
  GoalTier,
  GoalType,
  type IGoalPayload,
} from '../../../../domain/Goal';

interface GoalCreateModalProps {
  error: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: IGoalPayload) => Promise<void>;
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

export function GoalCreateModal({
  error,
  isSubmitting,
  onClose,
  onSubmit,
}: GoalCreateModalProps) {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetMonth, setTargetMonth] = useState('');
  const [tier, setTier] = useState<GoalTier>(GoalTier.Tier3_Dream);
  const [goalType, setGoalType] = useState<GoalType>(GoalType.Saving);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
        aria-labelledby="goal-create-title"
        aria-modal="true"
        className="goals-page__modal"
        role="dialog"
      >
        <div className="goals-page__modal-heading">
          <h2 id="goal-create-title">新增目標</h2>
          <button
            aria-label="關閉"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>
        <form className="goals-page__form" onSubmit={(event) => void handleSubmit(event)}>
          <label>
            目標名稱
            <input
              autoFocus
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
          <label>
            目標金額
            <input
              min="0.01"
              onChange={(event) => setTargetAmount(event.target.value)}
              required
              step="0.01"
              type="number"
              value={targetAmount}
            />
          </label>
          <label>
            目標月份
            <input
              id="goal-create-target-month"
              onChange={(event) => setTargetMonth(event.target.value)}
              type="month"
              value={targetMonth}
            />
          </label>
          <label>
            目標層級
            <select
              onChange={(event) => {
                const selected = tierOptions.find(
                  (option) => String(option.value) === event.target.value,
                );
                if (selected) {
                  setTier(selected.value);
                }
              }}
              value={tier}
            >
              {tierOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label>
            目標類型
            <select
              onChange={(event) => {
                const selected = goalTypeOptions.find(
                  (option) => String(option.value) === event.target.value,
                );
                if (selected) {
                  setGoalType(selected.value);
                }
              }}
              value={goalType}
            >
              {goalTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label>
            備註
            <textarea
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              value={note}
            />
          </label>
          {(formError || error) && (
            <p className="goals-page__error" role="alert">{formError ?? error}</p>
          )}
          <div className="goals-page__modal-actions">
            <button disabled={isSubmitting} onClick={onClose} type="button">取消</button>
            <button disabled={isSubmitting} type="submit">
              {isSubmitting ? '建立中…' : '建立目標'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
