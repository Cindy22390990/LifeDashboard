import http from './http';
import type {
  OnboardingRetryResponse,
  OnboardingStatusResponse,
} from '../../domain/onboarding';

export const OnboardingApi = {
  getStatus: (): Promise<OnboardingStatusResponse> =>
    http.get<OnboardingStatusResponse>('/onboarding/status'),

  retry: (): Promise<OnboardingRetryResponse> =>
    http.post<OnboardingRetryResponse>('/onboarding/retry'),
};
