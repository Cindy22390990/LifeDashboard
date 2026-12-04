import { useEffect } from 'react';
import { useOnboardingStore } from '../../../application/stores/onboardingStore';

export function OnboardingPendingPage() {
  const status = useOnboardingStore((state) => state.status);
  const error = useOnboardingStore((state) => state.error);
  const loadStatus = useOnboardingStore((state) => state.loadStatus);

  useEffect(() => {
    if (status !== 'InProgress') {
      return;
    }

    const intervalId = window.setInterval(() => {
      const state = useOnboardingStore.getState();
      if (!state.isLoading) {
        void loadStatus().catch(() => undefined);
      }
    }, 1500);

    return () => window.clearInterval(intervalId);
  }, [loadStatus, status]);

  return (
    <main role="status" aria-live="polite">
      <h1>初始化中</h1>
      <p>正在準備您的分類設定。</p>
      {error && (
        <div>
          <p role="alert">{error}</p>
          <button
            type="button"
            onClick={() => void loadStatus().catch(() => undefined)}
          >
            重新載入狀態
          </button>
        </div>
      )}
    </main>
  );
}
