// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GoalPurchaseRequestDto } from '../../../../api/dashboard-v4/dto/goalsMutationDto';
import { BucketType } from '../../../../domain/Category';
import { GoalStatus, GoalTier, GoalType, type IGoal } from '../../../../domain/Goal';
import type {
  V4AccountsReadViewModel,
  V4CategoryReadViewModel,
} from '../../../../mappers/dashboardV4';
import { GoalPurchaseModal } from './GoalPurchaseModal';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const goal: IGoal = {
  id: 1,
  name: 'New laptop',
  targetAmount: 1000,
  currentAmount: 100,
  tier: GoalTier.Tier3_Dream,
  goalType: GoalType.Purchase,
  status: GoalStatus.Active,
  note: '',
  completedDate: null,
};

const accounts: V4AccountsReadViewModel['items'] = [
  {
    id: 'account-id',
    name: 'Daily account',
    accountType: 'cashflow',
    balance: 500,
    isDisabled: false,
  },
];

const categories: V4CategoryReadViewModel[] = [
  {
    id: 'expense-category',
    name: 'Shopping',
    icon: 'bag',
    bucketType: BucketType.Entertainment,
    bucketTypeName: 'Entertainment',
    supportsExpense: true,
    supportsIncome: false,
    usageCount: 0,
  },
  {
    id: 'living-category',
    name: 'Living',
    icon: 'home',
    bucketType: BucketType.Living,
    bucketTypeName: 'Living',
    supportsExpense: true,
    supportsIncome: false,
    usageCount: 0,
  },
  {
    id: 'income-category',
    name: 'Income',
    icon: 'cash',
    bucketType: BucketType.Responsibility,
    bucketTypeName: 'Responsibility',
    supportsExpense: false,
    supportsIncome: true,
    usageCount: 0,
  },
];

describe('GoalPurchaseModal', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  function renderModal({
    isSubmitting = false,
    error = null,
    onSubmit = vi.fn().mockResolvedValue(undefined),
  }: {
    isSubmitting?: boolean;
    error?: string | null;
    onSubmit?: (request: GoalPurchaseRequestDto) => Promise<void>;
  } = {}) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    act(() => {
      root.render(
        <GoalPurchaseModal
          accounts={accounts}
          categories={categories}
          error={error}
          goal={goal}
          isOpen
          isSubmitting={isSubmitting}
          onClose={vi.fn()}
          onSubmit={onSubmit}
        />,
      );
    });

    return { onSubmit, container };
  }

  function setValue(
    element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
    value: string,
  ) {
    const prototype = element instanceof HTMLInputElement
      ? HTMLInputElement.prototype
      : element instanceof HTMLSelectElement
        ? HTMLSelectElement.prototype
        : HTMLTextAreaElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
    act(() => {
      setter?.call(element, value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  it('renders the purchase fields', () => {
    const { container: page } = renderModal();

    expect(page.querySelector('[role="dialog"]')?.textContent)
      .toContain('完成購買：New laptop');
    expect(page.querySelector('#goal-purchase-actual-amount')).not.toBeNull();
    expect(page.querySelector('#goal-purchase-account')).not.toBeNull();
    expect(page.querySelector('#goal-purchase-category')).not.toBeNull();
    expect(page.querySelector('#goal-purchase-note')).not.toBeNull();
  });

  it('only shows expense-supported categories outside the Living bucket', () => {
    const { container: page } = renderModal();
    const categorySelect = page.querySelector<HTMLSelectElement>(
      '#goal-purchase-category',
    );

    expect(Array.from(categorySelect?.options ?? []).map((option) => option.value))
      .toEqual(['', 'expense-category']);
  });

  it('blocks submission when required values are empty', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { container: page } = renderModal({ onSubmit });
    const form = page.querySelector('form');

    await act(async () => {
      form?.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });

    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('購買金額必須大於 0。');
    expect(onSubmit).not.toHaveBeenCalled();

    const amountInput = page.querySelector<HTMLInputElement>(
      '#goal-purchase-actual-amount',
    );
    if (!amountInput) {
      throw new Error('Purchase amount input was not found.');
    }
    setValue(amountInput, '75');

    await act(async () => {
      form?.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });

    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('請選擇扣款帳戶。');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits only the purchase request fields', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { container: page } = renderModal({ onSubmit });
    const amountInput = page.querySelector<HTMLInputElement>(
      '#goal-purchase-actual-amount',
    );
    const accountSelect = page.querySelector<HTMLSelectElement>(
      '#goal-purchase-account',
    );
    const categorySelect = page.querySelector<HTMLSelectElement>(
      '#goal-purchase-category',
    );
    const noteInput = page.querySelector<HTMLTextAreaElement>(
      '#goal-purchase-note',
    );
    if (!amountInput || !accountSelect || !categorySelect || !noteInput) {
      throw new Error('Purchase form fields were not found.');
    }

    setValue(amountInput, '75.5');
    setValue(accountSelect, 'account-id');
    setValue(categorySelect, 'expense-category');
    setValue(noteInput, '  Purchase note  ');

    await act(async () => {
      page.querySelector('form')?.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });

    expect(onSubmit).toHaveBeenCalledWith({
      actualAmount: 75.5,
      accountId: 'account-id',
      categoryId: 'expense-category',
      note: 'Purchase note',
    });
  });

  it('displays the API error', () => {
    const { container: page } = renderModal({ error: '帳戶餘額不足。' });

    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('帳戶餘額不足。');
  });

  it('disables submission while pending', () => {
    const { container: page } = renderModal({ isSubmitting: true });

    expect(page.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled)
      .toBe(true);
  });
});
