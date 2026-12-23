// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import type {
  FixedCommitmentReadDto,
  FixedCommitmentSummaryDto,
} from '../../../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import { FixedCommitmentsPage } from './FixedCommitmentsPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  query: {
    data: undefined as FixedCommitmentReadDto[] | undefined,
    error: undefined as ApiError | undefined,
    isError: false,
    isPending: true,
    isSuccess: false,
  },
  summary: {
    data: {
      month: '2026-12',
      totalAmount: 0,
      paidAmount: 0,
      paidCount: 0,
      pendingAmount: 0,
      pendingCount: 0,
      items: [],
    } as FixedCommitmentSummaryDto | undefined,
    error: undefined as ApiError | undefined,
    isError: false,
    isPending: false,
    isSuccess: true,
  },
  createMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
  updateMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
  paidMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
  },
  deleteMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
}));

vi.mock('../../../../hooks/dashboardV4/useFixedCommitmentsReadQuery', () => ({
  useFixedCommitmentsReadQuery: () => mocks.query,
}));

vi.mock('../../../../hooks/dashboardV4/useAccountsReadQuery', () => ({
  useAccountsReadQuery: () => ({
    data: { items: [{ id: 'bank', name: '華南銀行' }] },
    isPending: false,
  }),
}));

vi.mock('../../../../hooks/dashboardV4/useSetFixedCommitmentPaidMutation', () => ({
  useSetFixedCommitmentPaidMutation: () => mocks.paidMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useFixedCommitmentSummaryQuery', () => ({
  useFixedCommitmentSummaryQuery: () => mocks.summary,
}));

vi.mock('../../../../hooks/dashboardV4/useCreateFixedCommitmentMutation', () => ({
  useCreateFixedCommitmentMutation: () => mocks.createMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useUpdateFixedCommitmentMutation', () => ({
  useUpdateFixedCommitmentMutation: () => mocks.updateMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useDeleteFixedCommitmentMutation', () => ({
  useDeleteFixedCommitmentMutation: () => mocks.deleteMutation,
}));

describe('FixedCommitmentsPage', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.query.data = undefined;
    mocks.query.error = undefined;
    mocks.query.isError = false;
    mocks.query.isPending = true;
    mocks.query.isSuccess = false;
    mocks.summary.data = {
      month: '2026-12',
      totalAmount: 0,
      paidAmount: 0,
      paidCount: 0,
      pendingAmount: 0,
      pendingCount: 0,
      items: [],
    };
    mocks.summary.error = undefined;
    mocks.summary.isError = false;
    mocks.summary.isPending = false;
    mocks.summary.isSuccess = true;
    mocks.createMutation.error = undefined;
    mocks.createMutation.isPending = false;
    mocks.createMutation.mutate.mockReset();
    mocks.createMutation.reset.mockReset();
    mocks.updateMutation.error = undefined;
    mocks.updateMutation.isPending = false;
    mocks.updateMutation.mutate.mockReset();
    mocks.updateMutation.reset.mockReset();
    mocks.deleteMutation.error = undefined;
    mocks.deleteMutation.isPending = false;
    mocks.deleteMutation.mutate.mockReset();
    mocks.deleteMutation.reset.mockReset();
  });

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  async function renderPage() {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await rerenderPage();
  }

  async function rerenderPage() {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <FixedCommitmentsPage />
        </MemoryRouter>,
      );
    });
  }

  function setValue(
    element: HTMLInputElement | HTMLSelectElement,
    value: string,
  ) {
    const prototype = element instanceof HTMLInputElement
      ? HTMLInputElement.prototype
      : HTMLSelectElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
    act(() => {
      setter?.call(element, value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  it('renders the loading state', async () => {
    await renderPage();

    expect(container.querySelector('[role="status"]')?.textContent)
      .toBe('正在載入固定支出…');
  });

  it('renders the API error detail', async () => {
    mocks.query.error = new ApiError({
      status: 500,
      type: 'server-error',
      title: 'Server Error',
      detail: '固定支出讀取失敗。',
    });
    mocks.query.isError = true;
    mocks.query.isPending = false;

    await renderPage();

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toBe('固定支出讀取失敗。');
  });

  it('renders the empty state', async () => {
    mocks.query.data = [];
    mocks.query.isPending = false;
    mocks.query.isSuccess = true;

    await renderPage();

    expect(container.querySelector('[role="status"]')?.textContent)
      .toBe('目前沒有固定支出。');
  });

  it('renders the fields returned by the existing API', async () => {
    mocks.query.data = [{
      id: 'commitment-id',
      name: '房租',
      monthlyAmount: 12000,
      commitmentType: 1,
      startMonth: '2026-01-01',
      endMonth: '2026-12-01',
      dueDay: 10,
    }];
    mocks.query.isPending = false;
    mocks.query.isSuccess = true;

    await renderPage();

    expect(container.querySelectorAll('li')).toHaveLength(1);
    expect(container.textContent).toContain('房租');
    expect(container.textContent).toContain('$12,000.00');
    expect(container.textContent).toContain('租金');
    expect(container.textContent).toContain('2026-01 至 2026-12');
    expect(container.textContent).toContain('每月 10 日');
    expect(container.querySelectorAll('button')).toHaveLength(3);
    expect(container.textContent).toContain('新增固定支出');
  });

  it('renders the current-month fixed commitment summary total', async () => {
    mocks.summary.data = {
      month: '2027-04',
      totalAmount: 12_390,
      paidAmount: 0,
      paidCount: 0,
      pendingAmount: 0,
      pendingCount: 0,
      items: [],
    };
    await renderPage();

    expect(container.textContent).toContain('本月固定支出');
    expect(container.textContent).toContain('$12,390.00');
  });

  it('toggles paid status for active commitments that have a debit account', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 27, 12) });
    try {
      const base = {
        monthlyAmount: 100,
        commitmentType: 1 as const,
        startMonth: '2026-01-01',
        endMonth: null,
        dueDay: 28,
      };
      mocks.query.data = [
        { ...base, id: 'pending', name: '串流', accountId: 'bank' },
        { ...base, id: 'paid', name: '房租', accountId: 'bank' },
        { ...base, id: 'no-account', name: '電信', accountId: null },
        { ...base, id: 'inactive', name: '未來', accountId: 'bank' },
      ];
      mocks.query.isPending = false;
      mocks.query.isSuccess = true;
      mocks.summary.data!.items = ['pending', 'paid', 'no-account'].map((id) => ({
        id, name: id, amount: 100, dueDay: 28, isPaid: id === 'paid',
      }));
      mocks.paidMutation.mutate.mockReset();
      await renderPage();

      const boxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
      expect(boxes).toHaveLength(4);
      expect(boxes[3].disabled).toBe(true);
      expect(container.textContent).toContain('請先按「編輯」選擇扣款帳戶');
      expect(boxes[2].disabled).toBe(true);
      expect(container.textContent).toContain('華南銀行 · 待扣款（明天到期）');
      expect(container.textContent).toContain('華南銀行 · 已繳納');
      expect(container.textContent).toContain('本月未生效');

      act(() => boxes[0].click());
      act(() => boxes[1].click());
      expect(mocks.paidMutation.mutate.mock.calls).toEqual([
        [{ id: 'pending', paid: true, date: '2026-12-27' }],
        [{ id: 'paid', paid: false, date: '2026-12-27' }],
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('submits the create form using only the API-supported fields', async () => {
    await renderPage();

    const createButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.includes('新增固定支出'));
    expect(createButton).not.toBeUndefined();
    act(() => createButton?.click());

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('新增固定支出');
    const nameInput = container.querySelector<HTMLInputElement>(
      '[role="dialog"] input[name="name"]',
    );
    const amountInput = container.querySelector<HTMLInputElement>(
      '[role="dialog"] input[name="monthlyAmount"]',
    );
    const typeSelect = container.querySelector<HTMLSelectElement>(
      '[role="dialog"] select[name="commitmentType"]',
    );
    const months = container.querySelectorAll<HTMLInputElement>(
      '[role="dialog"] input[type="month"]',
    );
    const dueDayInput = container.querySelector<HTMLInputElement>(
      '[role="dialog"] input[name="dueDay"]',
    );

    expect(nameInput).not.toBeNull();
    expect(amountInput).not.toBeNull();
    expect(typeSelect).not.toBeNull();
    expect(dueDayInput).not.toBeNull();
    expect(months).toHaveLength(2);
    setValue(nameInput!, ' 房租 ');
    setValue(amountInput!, '12000');
    setValue(typeSelect!, '2');
    setValue(
      container.querySelector<HTMLSelectElement>('select[name="accountId"]')!,
      'bank',
    );
    setValue(months[0], '2026-12');
    setValue(months[1], '2027-11');
    setValue(dueDayInput!, '10');

    const submitButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '建立固定支出');
    act(() => submitButton?.click());

    expect(mocks.createMutation.mutate).toHaveBeenCalledWith(
      {
        name: '房租',
        monthlyAmount: 12000,
        commitmentType: 2,
        startMonth: '2026-12-01',
        endMonth: '2027-11-01',
        dueDay: 10,
        accountId: 'bank',
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );

    const mutationOptions = mocks.createMutation.mutate.mock.calls[0]?.[1];
    await act(async () => {
      await mutationOptions?.onSuccess?.();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('prefills the shared dialog and submits updates with ISO month dates', async () => {
    mocks.query.data = [{
      id: 'commitment-id',
      name: '房租',
      monthlyAmount: 12000,
      commitmentType: 1,
      startMonth: '2026-01-01',
      endMonth: '2026-12-01',
      dueDay: 10,
    }];
    mocks.query.isPending = false;
    mocks.query.isSuccess = true;
    await renderPage();

    const editButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '編輯');
    expect(editButton).not.toBeUndefined();
    act(() => editButton?.click());

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('編輯固定支出');
    const nameInput = container.querySelector<HTMLInputElement>(
      '[role="dialog"] input[name="name"]',
    );
    const amountInput = container.querySelector<HTMLInputElement>(
      '[role="dialog"] input[name="monthlyAmount"]',
    );
    const typeSelect = container.querySelector<HTMLSelectElement>(
      '[role="dialog"] select[name="commitmentType"]',
    );
    const months = container.querySelectorAll<HTMLInputElement>(
      '[role="dialog"] input[type="month"]',
    );
    const dueDayInput = container.querySelector<HTMLInputElement>(
      '[role="dialog"] input[name="dueDay"]',
    );
    expect(nameInput?.value).toBe('房租');
    expect(amountInput?.value).toBe('12000');
    expect(typeSelect?.value).toBe('1');
    expect(months[0].value).toBe('2026-01');
    expect(months[1].value).toBe('2026-12');
    expect(dueDayInput?.value).toBe('10');

    setValue(nameInput!, ' 房租更新 ');
    setValue(amountInput!, '12500');
    setValue(typeSelect!, '3');
    setValue(months[0], '2026-12');
    setValue(months[1], '');
    setValue(dueDayInput!, '25');
    const submitButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '儲存變更');
    act(() => submitButton?.click());

    expect(mocks.updateMutation.mutate).toHaveBeenCalledWith(
      {
        id: 'commitment-id',
        request: {
          name: '房租更新',
          monthlyAmount: 12500,
          commitmentType: 3,
          startMonth: '2026-12-01',
          endMonth: null,
          dueDay: 25,
          accountId: null,
        },
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );

    const mutationOptions = mocks.updateMutation.mutate.mock.calls[0]?.[1];
    await act(async () => {
      await mutationOptions?.onSuccess?.();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('opens the delete confirmation and closes it on cancel', async () => {
    mocks.query.data = [{
      id: 'commitment-id',
      name: '房租',
      monthlyAmount: 12000,
      commitmentType: 1,
      startMonth: '2026-01-01',
      endMonth: null,
      dueDay: 10,
    }];
    mocks.query.isPending = false;
    mocks.query.isSuccess = true;
    const nativeConfirm = vi.spyOn(window, 'confirm');
    await renderPage();

    const deleteButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '刪除');
    expect(deleteButton).not.toBeUndefined();
    act(() => deleteButton?.click());

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.textContent).toContain('確定要刪除「房租」嗎？');
    expect(nativeConfirm).not.toHaveBeenCalled();
    expect(mocks.deleteMutation.mutate).not.toHaveBeenCalled();

    const cancelButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '取消');
    act(() => cancelButton?.click());
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('confirms deletion and closes the dialog after success', async () => {
    mocks.query.data = [{
      id: 'commitment-id',
      name: '房租',
      monthlyAmount: 12000,
      commitmentType: 1,
      startMonth: '2026-01-01',
      endMonth: null,
      dueDay: 10,
    }];
    mocks.query.isPending = false;
    mocks.query.isSuccess = true;
    await renderPage();

    const deleteButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '刪除');
    act(() => deleteButton?.click());
    const confirmButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '確認刪除');
    act(() => confirmButton?.click());

    expect(mocks.deleteMutation.mutate).toHaveBeenCalledWith(
      'commitment-id',
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    const mutationOptions = mocks.deleteMutation.mutate.mock.calls[0]?.[1];
    await act(async () => {
      await mutationOptions?.onSuccess?.();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('keeps the confirmation open and displays API errors', async () => {
    mocks.query.data = [{
      id: 'commitment-id',
      name: '房租',
      monthlyAmount: 12000,
      commitmentType: 1,
      startMonth: '2026-01-01',
      endMonth: null,
      dueDay: 10,
    }];
    mocks.query.isPending = false;
    mocks.query.isSuccess = true;
    await renderPage();

    const deleteButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '刪除');
    act(() => deleteButton?.click());
    const confirmButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '確認刪除');
    act(() => confirmButton?.click());

    mocks.deleteMutation.error = new ApiError({
      status: 404,
      type: 'not-found',
      title: 'Not Found',
      detail: '找不到指定的固定支出。',
    });
    await rerenderPage();

    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    expect(container.querySelector('[role="alert"]')?.textContent)
      .toBe('找不到指定的固定支出。');
  });

  it('disables confirm and cancel while deletion is pending', async () => {
    mocks.query.data = [{
      id: 'commitment-id',
      name: '房租',
      monthlyAmount: 12000,
      commitmentType: 1,
      startMonth: '2026-01-01',
      endMonth: null,
      dueDay: 10,
    }];
    mocks.query.isPending = false;
    mocks.query.isSuccess = true;
    await renderPage();

    const deleteButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '刪除');
    act(() => deleteButton?.click());
    mocks.deleteMutation.isPending = true;
    await rerenderPage();

    const buttons = Array.from(container.querySelectorAll('button'));
    const cancelButton = buttons.find(
      (button) => button.textContent?.trim() === '取消',
    );
    const confirmButton = buttons.find(
      (button) => button.textContent?.trim() === '正在刪除…',
    );
    expect(cancelButton?.disabled).toBe(true);
    expect(confirmButton?.disabled).toBe(true);
  });
});
