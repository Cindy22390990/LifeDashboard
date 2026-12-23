// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n, { i18nReady } from '../../../i18n';
import NavigationDrawer from './NavigationDrawer';

vi.mock('../../../hooks/dashboardV4/useProfile', () => ({
  getNameInitial: (name: string) => name.charAt(0),
  useDisplayName: () => 'Cindy',
}));

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

function CurrentPath() {
  return <output>{useLocation().pathname}</output>;
}

describe('NavigationDrawer', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it.each([
    ['reports', '/dashboard-v4/reports'],
    ['budgets', '/dashboard-v4/budget'],
    ['fixedCommitments', '/dashboard-v4/recurring'],
    ['categories', '/dashboard-v4/categories'],
    ['settings', '/dashboard-v4/settings'],
  ])('opens %s and closes the drawer', async (key, path) => {
    await i18nReady;
    const onClose = vi.fn();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/dashboard']}>
          <I18nextProvider i18n={i18n}>
            <NavigationDrawer isOpen onClose={onClose} />
            <CurrentPath />
          </I18nextProvider>
        </MemoryRouter>,
      );
    });

    const label = i18n.t(`navigation.items.${key}`);
    const button = Array.from(container.querySelectorAll('button'))
      .find((candidate) => candidate.textContent?.includes(label));
    expect(button).toBeDefined();
    act(() => button?.click());

    expect(container.querySelector('output')?.textContent).toBe(path);
    expect(onClose).toHaveBeenCalledOnce();
    expect(button?.getAttribute('aria-current')).toBe('page');
    expect(container.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
  });
});
