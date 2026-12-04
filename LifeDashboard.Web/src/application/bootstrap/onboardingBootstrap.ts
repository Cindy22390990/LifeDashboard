export interface OnboardingBootstrapActions {
  loadStatus: () => Promise<void>;
  initializePending: () => Promise<void>;
  reset: () => void;
}

export async function synchronizeAuthenticatedOnboarding(
  isAuthenticated: boolean,
  actions: OnboardingBootstrapActions,
): Promise<void> {
  if (!isAuthenticated) {
    actions.reset();
    return;
  }

  try {
    await actions.loadStatus();
    await actions.initializePending();
  } catch {
    // Authentication state is owned by authStore and must remain unchanged.
  }
}
