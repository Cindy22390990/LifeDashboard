import { useState, type FormEvent } from 'react';
import type { GoalPurchaseRequestDto } from '../../../../api/dashboard-v4/dto/goalsMutationDto';
import { BucketType } from '../../../../domain/Category';
import type { IGoal } from '../../../../domain/Goal';
import type {
  V4AccountsReadViewModel,
  V4CategoryReadViewModel,
} from '../../../../mappers/dashboardV4';

interface GoalPurchaseModalProps {
  goal: IGoal;
  accounts: V4AccountsReadViewModel['items'];
  categories: V4CategoryReadViewModel[];
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (request: GoalPurchaseRequestDto) => Promise<void>;
}

export function GoalPurchaseModal({
  isOpen,
  ...props
}: GoalPurchaseModalProps) {
  if (!isOpen) {
    return null;
  }

  return <GoalPurchaseForm {...props} />;
}

function GoalPurchaseForm({
  goal,
  accounts,
  categories,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: Omit<GoalPurchaseModalProps, 'isOpen'>) {
  const [actualAmount, setActualAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const expenseCategories = categories.filter(
    (category) =>
      category.supportsExpense && category.bucketType !== BucketType.Living,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const parsedAmount = Number(actualAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('購買金額必須大於 0。');
      return;
    }
    if (!accountId) {
      setFormError('請選擇扣款帳戶。');
      return;
    }
    if (!categoryId) {
      setFormError('請選擇支出分類。');
      return;
    }

    setFormError(null);
    await onSubmit({
      actualAmount: parsedAmount,
      accountId,
      categoryId,
      note: note.trim(),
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
        aria-labelledby="goal-purchase-title"
        aria-modal="true"
        className="goals-page__modal"
        role="dialog"
      >
        <div className="goals-page__modal-heading">
          <h2 id="goal-purchase-title">完成購買：{goal.name}</h2>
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
          <label htmlFor="goal-purchase-actual-amount">實際金額</label>
          <input
            autoFocus
            id="goal-purchase-actual-amount"
            min="0.01"
            onChange={(event) => setActualAmount(event.target.value)}
            required
            step="any"
            type="number"
            value={actualAmount}
            disabled={isSubmitting}
          />
          <label htmlFor="goal-purchase-account">扣款帳戶</label>
          <select
            id="goal-purchase-account"
            onChange={(event) => setAccountId(event.target.value)}
            required
            value={accountId}
            disabled={isSubmitting}
          >
            <option value="">選擇帳戶</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name} — $ {account.balance.toLocaleString()}
              </option>
            ))}
          </select>
          <label htmlFor="goal-purchase-category">支出分類</label>
          <select
            id="goal-purchase-category"
            onChange={(event) => setCategoryId(event.target.value)}
            required
            value={categoryId}
            disabled={isSubmitting}
          >
            <option value="">選擇分類</option>
            {expenseCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
          <label htmlFor="goal-purchase-note">備註</label>
          <textarea
            id="goal-purchase-note"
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
              {isSubmitting ? '處理中…' : '確認購買'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
