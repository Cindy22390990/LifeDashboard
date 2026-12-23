import { useState, type FormEvent } from 'react';
import type { LivingBudgetReadDto } from '../../../../api/dashboard-v4/dto/livingBudgetDto';
import { useSetLivingBudgetMutation } from '../../../../hooks/dashboardV4/useLivingBudget';

interface LivingBudgetDialogProps {
  budget: LivingBudgetReadDto;
  formatMoney: (amount: number) => string;
  onClose: () => void;
}

export function LivingBudgetDialog({
  budget,
  formatMoney,
  onClose,
}: LivingBudgetDialogProps) {
  const mutation = useSetLivingBudgetMutation();
  const [payday, setPayday] = useState(String(budget.payday));
  const [income, setIncome] = useState(budget.expectedIncome?.toString() ?? '');
  const [limit, setLimit] = useState(budget.livingLimit?.toString() ?? '');
  const [validationError, setValidationError] = useState('');
  const otherFunds = Number(income) - budget.fixedCommitmentTotal - Number(limit);

  const close = () => {
    if (!mutation.isPending) onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const request = {
      payday: Number(payday),
      expectedIncome: Number(income),
      livingLimit: Number(limit),
    };
    if (!Number.isInteger(request.payday) || request.payday < 1 || request.payday > 31) {
      setValidationError('發薪日必須介於 1 到 31。');
      return;
    }
    if (!(request.expectedIncome > 0) || !(request.livingLimit > 0)) {
      setValidationError('預期月收入與生活預算必須大於 0。');
      return;
    }
    setValidationError('');
    mutation.mutate(request, { onSuccess: onClose });
  };

  return (
    <div
      className="category-limits__backdrop"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
      role="presentation"
    >
      <form
        aria-labelledby="living-budget-dialog-title"
        aria-modal="true"
        className="category-limits__dialog"
        noValidate
        onSubmit={handleSubmit}
        role="dialog"
      >
        <h2 id="living-budget-dialog-title">
          {budget.isEnabled ? '生活預算設定' : '開啟「生活預算模式」'}
        </h2>
        <p>生活預算不是強迫儲蓄，而是幫你抓出日常花費的安全邊界。</p>
        <label>
          <span>每月發薪日</span>
          <input
            autoFocus
            disabled={mutation.isPending}
            max="31"
            min="1"
            name="payday"
            onChange={(event) => setPayday(event.target.value)}
            type="number"
            value={payday}
          />
        </label>
        <label>
          <span>預期月收入</span>
          <input
            disabled={mutation.isPending}
            min="0"
            name="expectedIncome"
            onChange={(event) => setIncome(event.target.value)}
            step="0.01"
            type="number"
            value={income}
          />
        </label>
        <p>
          每月固定支出：{formatMoney(budget.fixedCommitmentTotal)}
          （依固定支出頁的設定計算）
        </p>
        <label>
          <span>每期生活預算</span>
          <input
            disabled={mutation.isPending}
            min="0"
            name="livingLimit"
            onChange={(event) => setLimit(event.target.value)}
            step="0.01"
            type="number"
            value={limit}
          />
        </label>
        {income && limit && Number.isFinite(otherFunds) && (
          <p role="status">
            {otherFunds >= 0
              ? `剩餘「其他可用資金」：${formatMoney(otherFunds)}`
              : `生活預算與固定支出超過預期收入 ${formatMoney(-otherFunds)}`}
          </p>
        )}
        {(validationError || mutation.error) && (
          <p role="alert">
            {validationError
              || mutation.error?.detail
              || '無法儲存生活預算，請稍後再試。'}
          </p>
        )}
        <div className="category-limits__actions">
          {budget.isEnabled && (
            <button
              disabled={mutation.isPending}
              onClick={() => mutation.mutate(null, { onSuccess: onClose })}
              type="button"
            >
              停用生活預算
            </button>
          )}
          <button disabled={mutation.isPending} onClick={close} type="button">
            {budget.isEnabled ? '取消' : '暫不啟用'}
          </button>
          <button disabled={mutation.isPending} type="submit">
            {mutation.isPending
              ? '儲存中…'
              : budget.isEnabled ? '儲存設定' : '完成並開始使用'}
          </button>
        </div>
      </form>
    </div>
  );
}
