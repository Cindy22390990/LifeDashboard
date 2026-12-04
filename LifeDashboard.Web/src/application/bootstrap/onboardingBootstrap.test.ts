import { describe, expect, it, vi } from 'vitest';
import { synchronizeAuthenticatedOnboarding } from './onboardingBootstrap';

describe('authenticated onboarding bootstrap', () => {
  it('login success loads onboarding status', async () => {
    const loadStatus = vi.fn().mockResolvedValue(undefined);
    const initializePending = vi.fn().mockResolvedValue(undefined);
    const reset = vi.fn();

    await synchronizeAuthenticatedOnboarding(true, {
      loadStatus,
      initializePending,
      reset,
    });

    expect(loadStatus).toHaveBeenCalledTimes(1);
    expect(initializePending).toHaveBeenCalledTimes(1);
    expect(reset).not.toHaveBeenCalled();
  });

  it('unauthenticated does not call onboarding API', async () => {
    const loadStatus = vi.fn().mockResolvedValue(undefined);
    const initializePending = vi.fn().mockResolvedValue(undefined);
    const reset = vi.fn();

    await synchronizeAuthenticatedOnboarding(false, {
      loadStatus,
      initializePending,
      reset,
    });

    expect(loadStatus).not.toHaveBeenCalled();
    expect(initializePending).not.toHaveBeenCalled();
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('onboarding API failure does not affect authentication state', async () => {
    const loadStatus = vi.fn().mockRejectedValue(new Error('failed'));
    const initializePending = vi.fn().mockResolvedValue(undefined);
    const reset = vi.fn();
    const isAuthenticated = true;

    await synchronizeAuthenticatedOnboarding(isAuthenticated, {
      loadStatus,
      initializePending,
      reset,
    });

    expect(isAuthenticated).toBe(true);
    expect(reset).not.toHaveBeenCalled();
    expect(initializePending).not.toHaveBeenCalled();
  });

  it('logout transition resets onboarding state', async () => {
    const loadStatus = vi.fn().mockResolvedValue(undefined);
    const initializePending = vi.fn().mockResolvedValue(undefined);
    const reset = vi.fn();

    await synchronizeAuthenticatedOnboarding(false, {
      loadStatus,
      initializePending,
      reset,
    });

    expect(reset).toHaveBeenCalledTimes(1);
  });
});
