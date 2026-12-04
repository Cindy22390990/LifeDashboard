import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OnboardingApi } from '../../infrastructure/api/onboardingApi';
import { useOnboardingStore } from './onboardingStore';

vi.mock('../../infrastructure/api/onboardingApi', () => ({
  OnboardingApi: {
    getStatus: vi.fn(),
    initialize: vi.fn(),
    retry: vi.fn(),
  },
}));

const mockedOnboardingApi = vi.mocked(OnboardingApi);

describe('onboardingStore', () => {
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

  it('loadStatus updates state successfully', async () => {
    mockedOnboardingApi.getStatus.mockResolvedValue({
      status: 'Completed',
      catalogVersion: 1,
      initialized: true,
      canRetry: false,
    });

    await useOnboardingStore.getState().loadStatus();

    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'Completed',
      initialized: true,
      canRetry: false,
      isLoading: false,
      error: null,
    });
  });

  it('RetryableFailure can retry', () => {
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      isLoading: false,
      error: null,
    });

    expect(useOnboardingStore.getState().canRetry).toBe(true);
  });

  it('retry success applies the returned status', async () => {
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
    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'Completed',
      initialized: true,
      canRetry: false,
      isLoading: false,
      error: null,
    });
  });

  it('Pending initialization posts to initialize and applies returned status', async () => {
    useOnboardingStore.setState({
      status: 'Pending',
      initialized: false,
      canRetry: false,
      isLoading: false,
      error: null,
    });
    mockedOnboardingApi.initialize.mockResolvedValue({
      status: 'Completed',
      catalogVersion: 1,
      initialized: true,
      canRetry: false,
    });

    await useOnboardingStore.getState().initializePending();

    expect(mockedOnboardingApi.initialize).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'Completed',
      initialized: true,
      isLoading: false,
      error: null,
    });
  });

  it('initializePending does not post for a non-Pending status', async () => {
    useOnboardingStore.setState({
      status: 'InProgress',
      initialized: false,
      canRetry: false,
      isLoading: false,
      error: null,
    });

    await useOnboardingStore.getState().initializePending();

    expect(mockedOnboardingApi.initialize).not.toHaveBeenCalled();
  });

  it('retry failure reloads the actual server status', async () => {
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      isLoading: false,
      error: null,
    });
    mockedOnboardingApi.retry.mockRejectedValue(new Error('conflict'));
    mockedOnboardingApi.getStatus.mockResolvedValue({
      status: 'InProgress',
      catalogVersion: 1,
      initialized: false,
      canRetry: false,
    });

    await expect(
      useOnboardingStore.getState().retryInitialization(),
    ).rejects.toThrow('conflict');

    expect(useOnboardingStore.getState()).toMatchObject({
      status: 'InProgress',
      canRetry: false,
      isLoading: false,
      error: null,
    });
  });

  it('API error keeps error state', async () => {
    mockedOnboardingApi.getStatus.mockRejectedValue(new Error('network'));

    await expect(
      useOnboardingStore.getState().loadStatus(),
    ).rejects.toThrow('network');

    expect(useOnboardingStore.getState()).toMatchObject({
      initialized: false,
      isLoading: false,
      error: '初始化狀態更新時發生未預期錯誤。',
    });
  });
});
