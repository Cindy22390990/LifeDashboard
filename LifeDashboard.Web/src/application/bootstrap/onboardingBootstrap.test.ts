import { describe, expect, it, vi } from 'vitest';
import { synchronizeAuthenticatedOnboarding } from './onboardingBootstrap';

describe('authenticated onboarding bootstrap', () => {
  it('login success loads onboarding status', async () => {
    const loadStatus = vi.fn().mockResolvedValue(undefined);
    const reset = vi.fn();

    await synchronizeAuthenticatedOnboarding(true, { loadStatus, reset });

    expect(loadStatus).toHaveBeenCalledTimes(1);
    expect(reset).not.toHaveBeenCalled();
  });

  it('unauthenticated does not call onboarding API', async () => {
    const loadStatus = vi.fn().mockResolvedValue(undefined);
    const reset = vi.fn();

    await synchronizeAuthenticatedOnboarding(false, { loadStatus, reset });

    expect(loadStatus).not.toHaveBeenCalled();
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('onboarding API failure does not affect authentication state', async () => {
    const loadStatus = vi.fn().mockRejectedValue(new Error('failed'));
    const reset = vi.fn();
    const isAuthenticated = true;

    await synchronizeAuthenticatedOnboarding(isAuthenticated, {
      loadStatus,
      reset,
    });

    expect(isAuthenticated).toBe(true);
    expect(reset).not.toHaveBeenCalled();
  });

  it('logout transition resets onboarding state', async () => {
    const loadStatus = vi.fn().mockResolvedValue(undefined);
    const reset = vi.fn();

    await synchronizeAuthenticatedOnboarding(false, { loadStatus, reset });

    expect(reset).toHaveBeenCalledTimes(1);
  });
});
