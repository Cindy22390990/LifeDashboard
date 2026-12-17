// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { UpdateGoalRequestDto } from '../../../../api/dashboard-v4/dto/goalsMutationDto';
import { GoalStatus, GoalTier, GoalType, type IGoal } from '../../../../domain/Goal';
import { GoalEditModal } from './GoalEditModal';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const goal: IGoal = {
  id: 8,
  name: 'Emergency fund',
  targetAmount: 100000,
  currentAmount: 25000,
  tier: GoalTier.Tier2_Burden,
  goalType: GoalType.Purchase,
  status: GoalStatus.Active,
  note: 'Current note',
  completedDate: null,
  targetMonth: '2027-04-01',
};

describe('GoalEditModal', () => {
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
    error = null,
    isSubmitting = false,
    onSubmit = vi.fn().mockResolvedValue(undefined),
  }: {
    error?: string | null;
    isSubmitting?: boolean;
    onSubmit?: (request: UpdateGoalRequestDto) => Promise<void>;
  } = {}) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    act(() => {
      root.render(
        <GoalEditModal
          error={error}
          goal={goal}
          isSubmitting={isSubmitting}
          onClose={vi.fn()}
          onSubmit={onSubmit}
        />,
      );
    });

    return { container, onSubmit };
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

  it('renders existing Goal values in the form', () => {
    const { container: page } = renderModal();

    expect(page.querySelector('[role="dialog"]')).not.toBeNull();
    expect(page.querySelector<HTMLInputElement>('#goal-edit-name')?.value)
      .toBe(goal.name);
    expect(page.querySelector<HTMLInputElement>('#goal-edit-target-amount')?.value)
      .toBe(String(goal.targetAmount));
    expect(page.querySelector<HTMLInputElement>('#goal-edit-target-month')?.value)
      .toBe('2027-04');
    expect(page.querySelector<HTMLSelectElement>('#goal-edit-tier')?.value)
      .toBe(String(goal.tier));
    expect(page.querySelector<HTMLSelectElement>('#goal-edit-type')?.value)
      .toBe(String(goal.goalType));
    expect(page.querySelector<HTMLTextAreaElement>('#goal-edit-note')?.value)
      .toBe(goal.note);
  });

  it('submits the editable fields without Goal-only fields', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { container: page } = renderModal({ onSubmit });
    const name = page.querySelector<HTMLInputElement>('#goal-edit-name');
    const amount = page.querySelector<HTMLInputElement>('#goal-edit-target-amount');
    const targetMonth = page.querySelector<HTMLInputElement>('#goal-edit-target-month');
    const tier = page.querySelector<HTMLSelectElement>('#goal-edit-tier');
    const goalType = page.querySelector<HTMLSelectElement>('#goal-edit-type');
    const note = page.querySelector<HTMLTextAreaElement>('#goal-edit-note');
    if (!name || !amount || !targetMonth || !tier || !goalType || !note) {
      throw new Error('Goal edit fields were not found.');
    }

    setValue(name, '  Updated fund  ');
    setValue(amount, '125000');
    setValue(targetMonth, '2027-05');
    setValue(tier, String(GoalTier.Tier3_Dream));
    setValue(goalType, String(GoalType.Saving));
    setValue(note, '  Updated note  ');

    await act(async () => {
      page.querySelector('form')?.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Updated fund',
      targetAmount: 125000,
      targetMonth: '2027-05-01',
      tier: GoalTier.Tier3_Dream,
      goalType: GoalType.Saving,
      note: 'Updated note',
    });
  });

  it('validates a non-empty name and positive target amount', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { container: page } = renderModal({ onSubmit });
    const name = page.querySelector<HTMLInputElement>('#goal-edit-name');
    const amount = page.querySelector<HTMLInputElement>('#goal-edit-target-amount');
    const form = page.querySelector('form');
    if (!name || !amount || !form) {
      throw new Error('Goal edit fields were not found.');
    }

    setValue(name, '   ');
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('請輸入目標名稱。');

    setValue(name, 'Emergency fund');
    setValue(amount, '0');
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('目標金額必須大於 0。');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('displays API errors and disables actions while pending', () => {
    const { container: page } = renderModal({
      error: '目標資料無效。',
      isSubmitting: true,
    });

    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('目標資料無效。');
    expect(page.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled)
      .toBe(true);
    expect(page.querySelector<HTMLButtonElement>('button[type="button"]')?.disabled)
      .toBe(true);
  });
});
