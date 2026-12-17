// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../../../api/dashboardV4/dashboardV4Client';
import type {
  CreateGoalRequestDto,
  GoalDepositRequestDto,
  GoalPurchaseRequestDto,
  UpdateGoalRequestDto,
} from '../../../../api/dashboard-v4/dto/goalsMutationDto';
import type { AccountsReadDto } from '../../../../api/dashboard-v4/dto/accountsReadDto';
import type { CategoryReadItemDto } from '../../../../api/dashboard-v4/dto/categoriesReadDto';
import type { GoalReadDto } from '../../../../api/dashboard-v4/dto/goalsReadDto';
import { AccountType } from '../../../../domain/Account';
import { AccountRepository } from '../../../../infrastructure/api/AccountRepository';
import { GoalsPage } from './GoalsPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const goal: GoalReadDto = {
  id: 1,
  name: '緊急預備金',
  targetAmount: 100000,
  currentAmount: 45000,
  tier: 1,
  goalType: 1,
  status: 1,
  note: '',
  completedDate: null,
  targetMonth: null,
};

const createdGoal: GoalReadDto = {
  ...goal,
  id: 2,
  name: '旅行基金',
  targetAmount: 25000,
  targetMonth: '2027-04-01',
};

const purchaseGoal: GoalReadDto = {
  ...goal,
  id: 3,
  name: '新筆電',
  goalType: 2,
};

const completedPurchaseGoal: GoalReadDto = {
  ...purchaseGoal,
  id: 4,
  name: '已完成筆電',
  status: 2,
  completedDate: '2026-12-07',
};

const accounts = [
  {
    id: 'source-account',
    name: '日常帳戶',
    type: AccountType.Cashflow,
    currentBalance: 10000,
    isSystemAccount: false,
    allowNegativeBalance: false,
  },
  {
    id: 'goal-account',
    name: '儲蓄帳戶',
    type: AccountType.Saving,
    currentBalance: 0,
    isSystemAccount: false,
    allowNegativeBalance: false,
  },
];

const v4Accounts: AccountsReadDto = {
  totalAssets: 10000,
  items: [
    {
      id: 'source-account',
      name: '日常帳戶',
      accountType: 'Cashflow',
      balance: 10000,
      isDisabled: false,
    },
    {
      id: 'goal-account',
      name: '儲蓄帳戶',
      accountType: 'Saving',
      balance: 0,
      isDisabled: false,
    },
  ],
};

const categories: CategoryReadItemDto[] = [
  {
    id: 'purchase-category',
    name: '購物',
    icon: 'bag',
    bucketType: 2,
    supportsExpense: true,
    supportsIncome: false,
    createdAt: '2026-12-07T00:00:00Z',
    usageCount: 0,
  },
];

describe('GoalsPage', () => {
  let container: HTMLDivElement | undefined;
  let root: Root | undefined;

  beforeEach(() => {
    vi.spyOn(AccountRepository, 'getAll').mockResolvedValue(accounts);
    vi.spyOn(dashboardV4Client, 'getAccounts').mockResolvedValue(v4Accounts);
    vi.spyOn(dashboardV4Client, 'getCategories').mockResolvedValue(categories);
  });

  afterEach(() => {
    if (root && container) {
      act(() => root?.unmount());
      container.remove();
    }
    root = undefined;
    container = undefined;
    vi.restoreAllMocks();
  });

  async function renderPage() {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    await act(async () => {
      root?.render(
        <QueryClientProvider client={queryClient}>
          <GoalsPage />
        </QueryClientProvider>,
      );
    });

    return container;
  }

  function getButton(label: string): HTMLButtonElement {
    const button = Array.from(container?.querySelectorAll('button') ?? [])
      .find((candidate) => candidate.textContent?.trim() === label);
    if (!button) {
      throw new Error(`Button not found: ${label}`);
    }
    return button;
  }

  function getDialogButton(label: string): HTMLButtonElement {
    const button = Array.from(
      container?.querySelectorAll<HTMLButtonElement>('[role="dialog"] button') ?? [],
    ).find((candidate) => candidate.textContent?.trim() === label);
    if (!button) {
      throw new Error(`Dialog button not found: ${label}`);
    }
    return button;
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

  function openCreateDialog() {
    act(() => getButton('＋ 新增目標').click());
    const dialog = container?.querySelector('[role="dialog"]');
    if (!dialog) {
      throw new Error('Goal create dialog was not opened.');
    }
    return dialog;
  }

  function openDepositDialog() {
    act(() => getButton('＋ 投入資金').click());
    const dialog = container?.querySelector('[role="dialog"]');
    if (!dialog) {
      throw new Error('Goal deposit dialog was not opened.');
    }
    return dialog;
  }

  function openPurchaseDialog() {
    act(() => getButton('完成購買').click());
    const dialog = container?.querySelector('[role="dialog"]');
    if (!dialog) {
      throw new Error('Goal purchase dialog was not opened.');
    }
    return dialog;
  }

  function fillPurchaseForm(
    amount: string,
    accountId: string,
    categoryId: string,
    note = '',
  ) {
    const amountInput = container?.querySelector<HTMLInputElement>(
      '#goal-purchase-actual-amount',
    );
    const accountSelect = container?.querySelector<HTMLSelectElement>(
      '#goal-purchase-account',
    );
    const categorySelect = container?.querySelector<HTMLSelectElement>(
      '#goal-purchase-category',
    );
    const noteInput = container?.querySelector<HTMLTextAreaElement>(
      '#goal-purchase-note',
    );
    if (!amountInput || !accountSelect || !categorySelect || !noteInput) {
      throw new Error('Goal purchase form fields were not found.');
    }
    setValue(amountInput, amount);
    setValue(accountSelect, accountId);
    setValue(categorySelect, categoryId);
    setValue(noteInput, note);
  }

  function fillDepositForm(
    amount: string,
    fromAccountId: string,
    toAccountId: string,
    note = '',
  ) {
    const amountInput = container?.querySelector<HTMLInputElement>(
      '#goal-deposit-amount',
    );
    const fromAccount = container?.querySelector<HTMLSelectElement>(
      '#goal-deposit-from-account',
    );
    const toAccount = container?.querySelector<HTMLSelectElement>(
      '#goal-deposit-to-account',
    );
    const noteInput = container?.querySelector<HTMLTextAreaElement>(
      '#goal-deposit-note',
    );
    if (!amountInput || !fromAccount || !toAccount || !noteInput) {
      throw new Error('Goal deposit form fields were not found.');
    }
    setValue(amountInput, amount);
    setValue(fromAccount, fromAccountId);
    setValue(toAccount, toAccountId);
    setValue(noteInput, note);
  }

  function fillCreateForm(name: string, amount: string) {
    const inputs = container?.querySelectorAll<HTMLInputElement>(
      '[role="dialog"] input',
    );
    if (!inputs || inputs.length < 2) {
      throw new Error('Goal create form inputs were not found.');
    }
    setValue(inputs[0], name);
    setValue(inputs[1], amount);
  }

  it('renders the loading state while goals are being fetched', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals')
      .mockImplementation(() => new Promise<GoalReadDto[]>(() => {}));

    const page = await renderPage();

    expect(page.querySelector('[role="status"]')?.textContent).toBe('目標載入中…');
  });

  it('renders API errors', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockRejectedValue(
      new ApiError({
        status: 500,
        type: 'server-error',
        title: 'Server Error',
        detail: '目標資料讀取失敗。',
      }),
    );

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.querySelector('[role="alert"]')?.textContent)
        .toContain('目標資料讀取失敗。');
    });
  });

  it('renders the empty state when no goals are returned', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([]);

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain('目前沒有目標。');
    });
  });

  it('renders goal data and derived progress from the API response', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([goal]);

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain('緊急預備金');
    });
    expect(page.textContent).toContain('1 個');
    expect(page.textContent).toContain('$45,000 / $100,000');
    expect(page.textContent).toContain('45% 達成');
    expect(page.textContent).toContain('還差 $55,000');
  });

  it('renders the target month without displaying a day', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([
      { ...goal, targetMonth: '2027-04-01' },
    ]);

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain('目標 2027/04');
    });
    expect(page.textContent).not.toContain('目標 2027/04/01');
  });

  it('does not display a target month when it is absent', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([completedPurchaseGoal]);

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain(completedPurchaseGoal.name);
    });
    expect(page.textContent).not.toContain('目標 2026/12');
  });

  it('edits a goal and submits the update through the mutation', async () => {
    const updatedGoal: GoalReadDto = {
      ...goal,
      name: '更新後的緊急預備金',
    };
    vi.spyOn(dashboardV4Client, 'getGoals')
      .mockResolvedValueOnce([goal])
      .mockResolvedValueOnce([updatedGoal]);
    const updateGoal = vi.spyOn(dashboardV4Client, 'updateGoal')
      .mockResolvedValue(undefined);
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain(goal.name);
    });
    act(() => getButton('編輯').click());

    const nameInput = page.querySelector<HTMLInputElement>('#goal-edit-name');
    if (!nameInput) {
      throw new Error('Goal edit name field was not found.');
    }
    setValue(nameInput, updatedGoal.name);
    act(() => getDialogButton('儲存變更').click());

    const expectedRequest: UpdateGoalRequestDto = {
      name: updatedGoal.name,
      targetAmount: goal.targetAmount,
      targetMonth: null,
      tier: goal.tier,
      goalType: goal.goalType,
      note: goal.note,
    };
    await vi.waitFor(() => {
      expect(updateGoal).toHaveBeenCalledWith(goal.id, expectedRequest);
      expect(page.querySelector('[role="dialog"]')).toBeNull();
      expect(page.textContent).toContain(updatedGoal.name);
    });
  });

  it('submits the existing create fields through the V4 mutation and refreshes the list', async () => {
    const getGoals = vi.spyOn(dashboardV4Client, 'getGoals')
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([createdGoal]);
    const createGoal = vi.spyOn(dashboardV4Client, 'createGoal')
      .mockResolvedValue(createdGoal);
    const page = await renderPage();

    openCreateDialog();
    fillCreateForm('  旅行基金  ', '25000');
    const targetMonthInput = container?.querySelector<HTMLInputElement>(
      '#goal-create-target-month',
    );
    if (!targetMonthInput) {
      throw new Error('Goal create target month field was not found.');
    }
    setValue(targetMonthInput, '2027-04');
    act(() => getButton('建立目標').click());

    const expectedRequest: CreateGoalRequestDto = {
      name: '旅行基金',
      targetAmount: 25000,
      targetMonth: '2027-04-01',
      tier: 3,
      goalType: 1,
      note: '',
    };
    await vi.waitFor(() => {
      expect(createGoal).toHaveBeenCalledWith(expectedRequest);
      expect(page.querySelector('[role="dialog"]')).toBeNull();
      expect(page.textContent).toContain('旅行基金');
    });
    expect(getGoals).toHaveBeenCalledTimes(2);
  });

  it('validates goal name and positive target amount before calling the API', async () => {
    const createGoal = vi.spyOn(dashboardV4Client, 'createGoal');
    await renderPage();
    const dialog = openCreateDialog();
    const form = dialog.querySelector('form');
    if (!form) {
      throw new Error('Goal create form was not found.');
    }

    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(dialog.textContent).toContain('請輸入目標名稱。');

    fillCreateForm('旅行基金', '0');
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(dialog.textContent).toContain('目標金額必須大於 0。');
    expect(createGoal).not.toHaveBeenCalled();
  });

  it('shows API detail in the dialog and keeps it open on failure', async () => {
    vi.spyOn(dashboardV4Client, 'createGoal').mockRejectedValue(
      new ApiError({
        status: 400,
        type: 'validation',
        title: 'Validation Failed',
        detail: '目標名稱無效。',
      }),
    );
    const page = await renderPage();

    openCreateDialog();
    fillCreateForm('旅行基金', '25000');
    act(() => getButton('建立目標').click());

    await vi.waitFor(() => {
      expect(page.querySelector('[role="alert"]')?.textContent)
        .toContain('目標名稱無效。');
    });
    expect(page.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('disables form actions while create is pending', async () => {
    let resolveCreate: ((response: GoalReadDto) => void) | undefined;
    vi.spyOn(dashboardV4Client, 'createGoal').mockImplementation(
      () => new Promise<GoalReadDto>((resolve) => {
        resolveCreate = resolve;
      }),
    );
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([]);
    await renderPage();

    openCreateDialog();
    fillCreateForm('旅行基金', '25000');
    act(() => getButton('建立目標').click());

    await vi.waitFor(() => {
      expect(getButton('建立中…').disabled).toBe(true);
      expect(getButton('取消').disabled).toBe(true);
    });

    await act(async () => {
      resolveCreate?.(createdGoal);
    });
    await vi.waitFor(() => {
      expect(container?.querySelector('[role="dialog"]')).toBeNull();
    });
  });

  it('submits the existing deposit fields and refreshes Goals after success', async () => {
    const updatedGoal: GoalReadDto = {
      ...goal,
      currentAmount: 47500,
    };
    const getGoals = vi.spyOn(dashboardV4Client, 'getGoals')
      .mockResolvedValueOnce([goal])
      .mockResolvedValueOnce([updatedGoal]);
    const depositGoal = vi.spyOn(dashboardV4Client, 'depositGoal')
      .mockResolvedValue(updatedGoal);
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('＋ 投入資金').disabled).toBe(false);
    });
    openDepositDialog();
    fillDepositForm('2500', 'source-account', 'goal-account', 'Monthly savings');
    act(() => getButton('確認存款').click());

    const expectedRequest: GoalDepositRequestDto = {
      amount: 2500,
      fromAccountId: 'source-account',
      toAccountId: 'goal-account',
      note: 'Monthly savings',
    };
    await vi.waitFor(() => {
      expect(depositGoal).toHaveBeenCalledWith(goal.id, expectedRequest);
      expect(page.querySelector('[role="dialog"]')).toBeNull();
      expect(page.textContent).toContain('$47,500 / $100,000');
    });
    expect(getGoals).toHaveBeenCalledTimes(2);
    expect(AccountRepository.getAll).toHaveBeenCalledTimes(2);
  });

  it('validates that deposit accounts differ before calling the API', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([goal]);
    const depositGoal = vi.spyOn(dashboardV4Client, 'depositGoal');
    await renderPage();

    await vi.waitFor(() => {
      expect(getButton('＋ 投入資金').disabled).toBe(false);
    });
    const dialog = openDepositDialog();
    fillDepositForm('100', 'source-account', 'source-account');

    const amountInput = dialog.querySelector<HTMLInputElement>(
      '#goal-deposit-amount',
    );
    expect(amountInput?.required).toBe(true);
    expect(amountInput?.min).toBe('0.01');
    act(() => {
      dialog.querySelector('form')?.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });

    expect(dialog.textContent).toContain('來源帳戶與轉入帳戶不可相同。');
    expect(depositGoal).not.toHaveBeenCalled();
  });

  it('disables deposit actions while the request is pending', async () => {
    let resolveDeposit: ((response: GoalReadDto) => void) | undefined;
    vi.spyOn(dashboardV4Client, 'depositGoal').mockImplementation(
      () => new Promise<GoalReadDto>((resolve) => {
        resolveDeposit = resolve;
      }),
    );
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([goal]);
    await renderPage();

    await vi.waitFor(() => {
      expect(getButton('＋ 投入資金').disabled).toBe(false);
    });
    openDepositDialog();
    fillDepositForm('100', 'source-account', 'goal-account');
    act(() => getButton('確認存款').click());

    await vi.waitFor(() => {
      expect(getButton('存款中…').disabled).toBe(true);
      expect(getButton('取消').disabled).toBe(true);
    });

    await act(async () => {
      resolveDeposit?.({ ...goal, currentAmount: 45100 });
    });
    await vi.waitFor(() => {
      expect(container?.querySelector('[role="dialog"]')).toBeNull();
    });
  });

  it('shows API detail and keeps the deposit dialog open on failure', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([goal]);
    vi.spyOn(dashboardV4Client, 'depositGoal').mockRejectedValue(
      new ApiError({
        status: 409,
        type: 'conflict',
        title: 'Conflict',
        detail: '存款金額超過帳戶餘額。',
      }),
    );
    await renderPage();

    await vi.waitFor(() => {
      expect(getButton('＋ 投入資金').disabled).toBe(false);
    });
    openDepositDialog();
    fillDepositForm('25000', 'source-account', 'goal-account');
    act(() => getButton('確認存款').click());

    await vi.waitFor(() => {
      expect(container?.querySelector('[role="alert"]')?.textContent)
        .toContain('存款金額超過帳戶餘額。');
    });
    expect(container?.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('shows Purchase action only for active Purchase goals', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([
      goal,
      purchaseGoal,
      completedPurchaseGoal,
    ]);
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain('新筆電');
    });

    const cards = Array.from(page.querySelectorAll('.goals-page__goal'));
    const savingCard = cards.find(
      (card) => card.querySelector('h3')?.textContent === goal.name,
    );
    const activePurchaseCard = cards.find(
      (card) => card.querySelector('h3')?.textContent === purchaseGoal.name,
    );
    const completedPurchaseCard = cards.find(
      (card) => card.querySelector('h3')?.textContent === completedPurchaseGoal.name,
    );

    expect(savingCard?.textContent).not.toContain('完成購買');
    expect(activePurchaseCard?.textContent).toContain('完成購買');
    expect(completedPurchaseCard?.textContent).not.toContain('完成購買');
  });

  it('opens the Purchase modal for an active Purchase goal', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([purchaseGoal]);
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('完成購買')).toBeDefined();
    });
    openPurchaseDialog();

    expect(page.querySelector('[role="dialog"]')?.textContent)
      .toContain('完成購買：新筆電');
  });

  it('submits the Purchase request and closes the modal after success', async () => {
    const getGoals = vi.spyOn(dashboardV4Client, 'getGoals')
      .mockResolvedValue([completedPurchaseGoal]);
    getGoals.mockResolvedValueOnce([purchaseGoal]);
    const purchaseGoalRequest = vi
      .spyOn(dashboardV4Client, 'purchaseGoal')
      .mockResolvedValue(completedPurchaseGoal);
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('完成購買')).toBeDefined();
    });
    openPurchaseDialog();
    fillPurchaseForm('75', 'source-account', 'purchase-category', 'Laptop');
    act(() => getButton('確認購買').click());

    const expectedRequest: GoalPurchaseRequestDto = {
      actualAmount: 75,
      accountId: 'source-account',
      categoryId: 'purchase-category',
      note: 'Laptop',
    };
    await vi.waitFor(() => {
      expect(purchaseGoalRequest).toHaveBeenCalledWith(
        purchaseGoal.id,
        expectedRequest,
      );
      expect(page.querySelector('[role="dialog"]')).toBeNull();
    });
  });

  it('shows Purchase API errors and keeps the modal open', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([purchaseGoal]);
    vi.spyOn(dashboardV4Client, 'purchaseGoal').mockRejectedValue(
      new ApiError({
        status: 409,
        type: 'conflict',
        title: 'Conflict',
        detail: '帳戶餘額不足。',
      }),
    );
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('完成購買')).toBeDefined();
    });
    openPurchaseDialog();
    fillPurchaseForm('75', 'source-account', 'purchase-category');
    act(() => getButton('確認購買').click());

    await vi.waitFor(() => {
      expect(page.querySelector('[role="alert"]')?.textContent)
        .toContain('帳戶餘額不足。');
    });
    expect(page.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('shows Delete only for active goals', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([
      goal,
      purchaseGoal,
      completedPurchaseGoal,
    ]);
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain('已完成筆電');
    });

    const cards = Array.from(page.querySelectorAll('.goals-page__goal'));
    const activeCard = cards.find(
      (card) => card.querySelector('h3')?.textContent === goal.name,
    );
    const completedCard = cards.find(
      (card) => card.querySelector('h3')?.textContent === completedPurchaseGoal.name,
    );

    expect(activeCard?.textContent).toContain('Delete');
    expect(completedCard?.textContent).not.toContain('Delete');
  });

  it('opens the Delete confirmation dialog', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([goal]);
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('Delete')).toBeDefined();
    });
    act(() => getButton('Delete').click());

    const dialog = page.querySelector('[role="dialog"]');
    expect(dialog?.querySelector('h2')?.textContent).toBe('Delete Goal?');
    expect(dialog?.textContent).toContain('This action cannot be undone.');
    expect(dialog?.textContent).toContain('Cancel');
    expect(dialog?.textContent).toContain('Delete');
  });

  it('does not call the API when Delete confirmation is cancelled', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([goal]);
    const deleteGoal = vi.spyOn(dashboardV4Client, 'deleteGoal');
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('Delete')).toBeDefined();
    });
    act(() => getButton('Delete').click());
    act(() => getDialogButton('Cancel').click());

    expect(deleteGoal).not.toHaveBeenCalled();
    expect(page.querySelector('[role="dialog"]')).toBeNull();
  });

  it('deletes the goal and closes the dialog after success', async () => {
    const getGoals = vi.spyOn(dashboardV4Client, 'getGoals')
      .mockResolvedValueOnce([goal])
      .mockResolvedValueOnce([]);
    const deleteGoal = vi.spyOn(dashboardV4Client, 'deleteGoal').mockResolvedValue();
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('Delete')).toBeDefined();
    });
    act(() => getButton('Delete').click());
    act(() => getDialogButton('Delete').click());

    await vi.waitFor(() => {
      expect(deleteGoal).toHaveBeenCalledWith(goal.id);
      expect(page.querySelector('[role="dialog"]')).toBeNull();
      expect(page.textContent).toContain('目前沒有目標。');
    });
    expect(getGoals).toHaveBeenCalledTimes(2);
  });

  it('shows Delete API errors and keeps the confirmation dialog open', async () => {
    vi.spyOn(dashboardV4Client, 'getGoals').mockResolvedValue([goal]);
    vi.spyOn(dashboardV4Client, 'deleteGoal').mockRejectedValue(
      new ApiError({
        status: 409,
        type: 'conflict',
        title: 'Conflict',
        detail: '目標目前無法刪除。',
      }),
    );
    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getButton('Delete')).toBeDefined();
    });
    act(() => getButton('Delete').click());
    act(() => getDialogButton('Delete').click());

    await vi.waitFor(() => {
      expect(page.querySelector('[role="alert"]')?.textContent)
        .toContain('目標目前無法刪除。');
    });
    expect(page.querySelector('[role="dialog"]')).not.toBeNull();
  });
});
