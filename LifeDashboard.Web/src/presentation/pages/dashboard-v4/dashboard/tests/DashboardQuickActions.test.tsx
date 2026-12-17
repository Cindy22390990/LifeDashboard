// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import {
  DashboardQuickActions,
  type DashboardQuickActionViewModel,
} from '../components/DashboardQuickActions';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const actions: DashboardQuickActionViewModel[] = [
  { label: '新增交易', detail: '前往交易頁新增一筆', to: '/dashboard-v4/transactions' },
  { label: '查看帳戶', detail: '資產與帳戶餘額', to: '/dashboard-v4/accounts' },
  { label: '檢視報表', detail: '本月收支與主要支出分類', to: '/dashboard-v4/reports' },
  { label: '管理預算', detail: '查看本期生活預算', to: '/dashboard-v4/budget' },
];

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname}</output>;
}

describe('DashboardQuickActions', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) act(() => root.unmount());
    container?.remove();
  });

  function render() {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/dashboard-v4']}>
          <DashboardQuickActions actions={actions} />
          <LocationDisplay />
        </MemoryRouter>,
      );
    });
    return container;
  }

  it('renders the same four actions with their labels and routes', () => {
    const page = render();
    const links = Array.from(page.querySelectorAll<HTMLAnchorElement>(
      '.v4-dashboard-action',
    ));

    expect(links).toHaveLength(4);
    expect(links.map((link) => link.querySelector('strong')?.textContent))
      .toEqual(['新增交易', '查看帳戶', '檢視報表', '管理預算']);
    expect(links.map((link) => link.getAttribute('href')))
      .toEqual([
        '/dashboard-v4/transactions',
        '/dashboard-v4/accounts',
        '/dashboard-v4/reports',
        '/dashboard-v4/budget',
      ]);
    expect(links[0].textContent).toContain('前往交易頁新增一筆');
  });

  it('navigates to the selected action route when clicked', () => {
    const page = render();

    act(() => {
      page.querySelector<HTMLAnchorElement>(
        'a[href="/dashboard-v4/reports"]',
      )?.click();
    });

    expect(page.querySelector('[data-testid="location"]')?.textContent)
      .toBe('/dashboard-v4/reports');
  });
});
