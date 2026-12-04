import { useOnboardingStore } from '../../../application/stores/onboardingStore';

export function OnboardingFailurePage() {
  const canRetry = useOnboardingStore((state) => state.canRetry);
  const isLoading = useOnboardingStore((state) => state.isLoading);
  const retryInitialization = useOnboardingStore(
    (state) => state.retryInitialization,
  );
  const error = useOnboardingStore((state) => state.error);

  const handleRetry = () => {
    void retryInitialization().catch(() => undefined);
  };

  return (
    <main role="alert">
      <h1>初始化失敗</h1>
      {error && <p>{error}</p>}
      <button
        type="button"
        onClick={handleRetry}
        disabled={!canRetry || isLoading}
      >
        {isLoading ? '重試中…' : 'Retry'}
      </button>
    </main>
  );
}
