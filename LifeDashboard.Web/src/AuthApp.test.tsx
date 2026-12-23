// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AuthApp from './AuthApp';
import i18n, { i18nReady } from './i18n';

vi.mock('./application/bootstrap/useAuthenticatedOnboardingBootstrap', () => ({
  useAuthenticatedOnboardingBootstrap: () => undefined,
}));
vi.mock('./presentation/RequireAuth', async () => {
  const { Outlet } = await import('react-router-dom');
  return { default: () => <Outlet /> };
});
vi.mock('./presentation/guards/RequireCategoryInitialization', () => ({
  RequireCategoryInitialization: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('./presentation/pages/dashboard-v4/reports/ReportsPage', () => ({
  ReportsPage: () => <main>reports-page</main>,
}));
vi.mock('./presentation/pages/dashboard-v4/budget/BudgetPage', () => ({
  BudgetPage: () => <main>budget-page</main>,
}));
vi.mock('./presentation/pages/dashboard-v4/recurring/FixedCommitmentsPage', () => ({
  FixedCommitmentsPage: () => <main>recurring-page</main>,
}));
vi.mock('./presentation/pages/dashboard-v4/categories/CategoriesPage', () => ({
  CategoriesPage: () => <main>categories-page</main>,
}));
vi.mock('./presentation/pages/dashboard-v4/settings/SettingsPage', () => ({
  SettingsPage: () => <main>settings-page</main>,
}));
vi.mock('./presentation/pages/PlanPage', () => ({
  default: () => <main>plan-page</main>,
}));
vi.mock('./presentation/pages/MePage', () => ({
  default: () => <main>me-page</main>,
}));

vi.mock('./hooks/dashboardV4/useProfile', () => ({
  getNameInitial: (name: string) => name.charAt(0),
  useDisplayName: () => 'Cindy',
}));

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('AuthApp side navigation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    window.history.replaceState(null, '', '/');
  });

  it.each([
    'reports',
    'budget',
    'recurring',
    'categories',
    'settings',
    'plan',
    'me',
  ])('renders %s inside the side navigation shell', async (page) => {
    await i18nReady;
    window.history.replaceState(null, '', `/dashboard-v4/${page}`);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(<I18nextProvider i18n={i18n}><AuthApp /></I18nextProvider>);
    });

    const shell = container.querySelector('.dashboard-shell');
    expect(shell?.querySelector('main')?.textContent).toBe(`${page}-page`);
    expect(shell?.querySelector('.dashboard-v3__menu-trigger')).not.toBeNull();
    expect(shell?.querySelector('.dashboard-v3__topbar time')).not.toBeNull();
  });
});
