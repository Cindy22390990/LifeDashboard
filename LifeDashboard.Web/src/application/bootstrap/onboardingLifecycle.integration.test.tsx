// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../stores/authStore';
import { useOnboardingStore } from '../stores/onboardingStore';
import { OnboardingApi } from '../../infrastructure/api/onboardingApi';
import { useAuthenticatedOnboardingBootstrap } from './useAuthenticatedOnboardingBootstrap';
import { RequireCategoryInitialization } from '../../presentation/guards/RequireCategoryInitialization';

vi.mock('../../infrastructure/api/onboardingApi', () => ({
  OnboardingApi: {
    getStatus: vi.fn(),
    initialize: vi.fn(),
    retry: vi.fn(),
  },
}));

const mockedOnboardingApi = vi.mocked(OnboardingApi);

let container: HTMLDivElement;
let root: Root;

function OnboardingLifecycleApp() {
  useAuthenticatedOnboardingBootstrap();

  return (
    <RequireCategoryInitialization>
      <div>Dashboard route</div>
    </RequireCategoryInitialization>
  );
}

function renderApp() {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);

  act(() => {
    root.render(<OnboardingLifecycleApp />);
  });
}

async function login() {
  await act(async () => {
    useAuthStore.getState().login('test-token', 'test-user');
    await Promise.resolve();
    await Promise.resolve();
  });
}

beforeEach(() => {
  localStorage.clear();
  useAuthStore.setState({
    token: null,
    username: null,
    isAuthenticated: false,
  });
  useOnboardingStore.getState().reset();
  vi.clearAllMocks();
  vi.useRealTimers();
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  useAuthStore.getState().logout();
  vi.useRealTimers();
});

describe('UserOnboarding lifecycle integration', () => {
  it('loads status after login and allows a Completed user to access the route', async () => {
    mockedOnboardingApi.getStatus.mockResolvedValue({
      status: 'Completed',
      catalogVersion: 1,
      initialized: true,
      canRetry: false,
    });
    renderApp();

    expect(mockedOnboardingApi.getStatus).not.toHaveBeenCalled();

    await login();

    expect(mockedOnboardingApi.getStatus).toHaveBeenCalledTimes(1);
    expect(mockedOnboardingApi.initialize).not.toHaveBeenCalled();
    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'Completed',
      initialized: true,
      canRetry: false,
    });
    expect(container.textContent).toContain('Dashboard route');
  });

  it('initializes Pending onboarding and updates the route state from the API response', async () => {
    mockedOnboardingApi.getStatus.mockResolvedValue({
      status: 'Pending',
      catalogVersion: null,
      initialized: false,
      canRetry: false,
    });
    mockedOnboardingApi.initialize.mockResolvedValue({
      status: 'Completed',
      catalogVersion: 1,
      initialized: true,
      canRetry: false,
    });
    renderApp();

    await login();

    expect(mockedOnboardingApi.getStatus).toHaveBeenCalledTimes(1);
    expect(mockedOnboardingApi.initialize).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'Completed',
      initialized: true,
      canRetry: false,
      isLoading: false,
      error: null,
    });
    expect(container.textContent).toContain('Dashboard route');
  });

  it('shows RetryableFailure and retrying to Completed opens the route', async () => {
    mockedOnboardingApi.getStatus.mockResolvedValue({
      status: 'RetryableFailure',
      catalogVersion: 1,
      initialized: false,
      canRetry: true,
    });
    mockedOnboardingApi.retry.mockResolvedValue({
      status: 'Completed',
      catalogVersion: 1,
      initialized: true,
      canRetry: false,
    });
    renderApp();

    await login();

    expect(container.textContent).toContain('初始化失敗');
    expect(container.textContent).toContain('Retry');

    const retryButton = container.querySelector('button');
    expect(retryButton).not.toBeNull();

    await act(async () => {
      retryButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(mockedOnboardingApi.retry).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'Completed',
      initialized: true,
      canRetry: false,
      isLoading: false,
    });
    expect(container.textContent).toContain('Dashboard route');
  });

  it('polls InProgress status and opens the route when the API reports Completed', async () => {
    vi.useFakeTimers();
    mockedOnboardingApi.getStatus
      .mockResolvedValueOnce({
        status: 'InProgress',
        catalogVersion: 1,
        initialized: false,
        canRetry: false,
      })
      .mockResolvedValueOnce({
        status: 'Completed',
        catalogVersion: 1,
        initialized: true,
        canRetry: false,
      });
    renderApp();

    await login();

    expect(container.textContent).toContain('初始化中');
    expect(mockedOnboardingApi.getStatus).toHaveBeenCalledTimes(1);
    expect(mockedOnboardingApi.initialize).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(mockedOnboardingApi.getStatus).toHaveBeenCalledTimes(2);
    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'Completed',
      initialized: true,
      isLoading: false,
    });
    expect(container.textContent).toContain('Dashboard route');
  });
});
