import type { ReactNode } from 'react';
import { useOnboardingStore } from '../../application/stores/onboardingStore';
import { OnboardingPendingPage } from '../pages/onboarding/OnboardingPendingPage';
import { OnboardingFailurePage } from '../pages/onboarding/OnboardingFailurePage';

interface RequireCategoryInitializationProps {
  children: ReactNode;
}

export function RequireCategoryInitialization({
  children,
}: RequireCategoryInitializationProps) {
  const status = useOnboardingStore((state) => state.status);
  const isLoading = useOnboardingStore((state) => state.isLoading);

  if (status === 'Completed' || status === 'NotRequired') {
    return <>{children}</>;
  }

  if (status === 'RetryableFailure') {
    return <OnboardingFailurePage />;
  }

  if (
    status === 'Pending' ||
    status === 'InProgress' ||
    status === null ||
    isLoading
  ) {
    return <OnboardingPendingPage />;
  }

  return <OnboardingPendingPage />;
}
