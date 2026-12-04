import axios from 'axios';
import { create } from 'zustand';
import type {
  OnboardingStatus,
  OnboardingStatusResponse,
} from '../../domain/onboarding';
import { OnboardingApi } from '../../infrastructure/api/onboardingApi';

interface ApiError {
  message?: string;
  detail?: string;
  errorCode?: string;
}

interface OnboardingState {
  status: OnboardingStatus | null;
  initialized: boolean;
  canRetry: boolean;
  isLoading: boolean;
  error: string | null;
  reset: () => void;
  loadStatus: () => Promise<void>;
  initializePending: () => Promise<void>;
  retryInitialization: () => Promise<void>;
}

function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiError>(error)) {
    return '初始化狀態更新時發生未預期錯誤。';
  }

  return error.response?.data?.message
    ?? error.response?.data?.detail
    ?? '無法更新初始化狀態，請稍後再試。';
}

function applyStatus(
  set: (
    partial:
      | Partial<OnboardingState>
      | ((state: OnboardingState) => Partial<OnboardingState>)
  ) => void,
  response: OnboardingStatusResponse,
) {
  set({
    status: response.status,
    initialized: response.initialized,
    canRetry: response.canRetry,
    isLoading: false,
    error: null,
  });
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  status: null,
  initialized: false,
  canRetry: false,
  isLoading: false,
  error: null,

  reset: () => {
    set({
      status: null,
      initialized: false,
      canRetry: false,
      isLoading: false,
      error: null,
    });
  },

  loadStatus: async () => {
    set({ isLoading: true, initialized: false, error: null });
    try {
      const response = await OnboardingApi.getStatus();
      applyStatus(set, response);
    } catch (error) {
      set({
        isLoading: false,
        initialized: false,
        error: getErrorMessage(error),
      });
      throw error;
    }
  },

  initializePending: async () => {
    if (get().status !== 'Pending') {
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await OnboardingApi.initialize();
      applyStatus(set, response);
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(error),
      });

      try {
        const latestStatus = await OnboardingApi.getStatus();
        applyStatus(set, latestStatus);
      } catch (statusError) {
        set({
          isLoading: false,
          error: getErrorMessage(statusError),
        });
      }

      throw error;
    }
  },

  retryInitialization: async () => {
    if (!get().canRetry) {
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await OnboardingApi.retry();
      applyStatus(set, response);
    } catch (error) {
      set({
        isLoading: false,
        error: getErrorMessage(error),
      });

      try {
        const latestStatus = await OnboardingApi.getStatus();
        applyStatus(set, latestStatus);
      } catch (statusError) {
        set({
          isLoading: false,
          error: getErrorMessage(statusError),
        });
      }

      throw error;
    }
  },
}));
