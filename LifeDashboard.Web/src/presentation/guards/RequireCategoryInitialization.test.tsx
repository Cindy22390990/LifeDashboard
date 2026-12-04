// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OnboardingApi } from '../../infrastructure/api/onboardingApi';
import { useOnboardingStore } from '../../application/stores/onboardingStore';
import { RequireCategoryInitialization } from './RequireCategoryInitialization';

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

async function renderGuard() {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(
    <RequireCategoryInitialization>
      <div>children</div>
    </RequireCategoryInitialization>,
    );
  });
}

function cleanup() {
  act(() => root.unmount());
  container.remove();
}

describe('RequireCategoryInitialization', () => {
  beforeEach(() => {
    useOnboardingStore.setState({
      status: null,
      initialized: false,
      canRetry: false,
      isLoading: false,
      error: null,
    });
    vi.clearAllMocks();
  });

  it('Completed renders children', async () => {
    useOnboardingStore.setState({
      status: 'Completed',
      initialized: true,
      canRetry: false,
    });

    await renderGuard();
    expect(container.textContent).toContain('children');
    cleanup();
  });

  it('NotRequired renders children', async () => {
    useOnboardingStore.setState({
      status: 'NotRequired',
      initialized: true,
      canRetry: false,
    });

    await renderGuard();
    expect(container.textContent).toContain('children');
    cleanup();
  });

  it('InProgress renders pending page', async () => {
    useOnboardingStore.setState({
      status: 'InProgress',
      initialized: false,
      canRetry: false,
    });

    await renderGuard();
    expect(container.textContent).toContain('初始化中');
    cleanup();
  });

  it('Pending renders the pending page', async () => {
    useOnboardingStore.setState({
      status: 'Pending',
      initialized: false,
      canRetry: false,
    });

    await renderGuard();
    expect(container.textContent).toContain('初始化中');
    cleanup();
  });

  it('RetryableFailure renders failure page', async () => {
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      error: '初始化失敗',
    });

    await renderGuard();
    expect(container.textContent).toContain('初始化失敗');
    expect(container.textContent).toContain('Retry');
    cleanup();
  });

  it('retry success reloads status', async () => {
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      isLoading: false,
      error: null,
    });
    mockedOnboardingApi.retry.mockResolvedValue({
      status: 'Completed',
      catalogVersion: 1,
      initialized: true,
      canRetry: false,
    });

    await useOnboardingStore.getState().retryInitialization();

    expect(mockedOnboardingApi.retry).toHaveBeenCalledTimes(1);
    expect(mockedOnboardingApi.getStatus).not.toHaveBeenCalled();
    expect(useOnboardingStore.getState().status).toBe('Completed');
    expect(useOnboardingStore.getState().initialized).toBe(true);
  });
});
