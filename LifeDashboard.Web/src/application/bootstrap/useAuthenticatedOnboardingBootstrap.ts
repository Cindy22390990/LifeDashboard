import { useEffect, useRef } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useOnboardingStore } from '../stores/onboardingStore';
import { synchronizeAuthenticatedOnboarding } from './onboardingBootstrap';

export function useAuthenticatedOnboardingBootstrap(): void {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loadStatus = useOnboardingStore((state) => state.loadStatus);
  const initializePending = useOnboardingStore(
    (state) => state.initializePending,
  );
  const reset = useOnboardingStore((state) => state.reset);
  const previousAuthenticated = useRef<boolean | null>(null);

  useEffect(() => {
    if (previousAuthenticated.current === isAuthenticated) {
      return;
    }

    previousAuthenticated.current = isAuthenticated;
    void synchronizeAuthenticatedOnboarding(isAuthenticated, {
      loadStatus,
      initializePending,
      reset,
    });
  }, [isAuthenticated, initializePending, loadStatus, reset]);
}
