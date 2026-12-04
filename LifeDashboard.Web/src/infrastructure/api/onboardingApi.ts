import http from './http';
import type {
  OnboardingStatusResponse,
} from '../../domain/onboarding';

export const OnboardingApi = {
  getStatus: (): Promise<OnboardingStatusResponse> =>
    http.get<OnboardingStatusResponse>('/onboarding/status'),

  initialize: (): Promise<OnboardingStatusResponse> =>
    http.post<OnboardingStatusResponse>('/onboarding/initialize'),

  retry: (): Promise<OnboardingStatusResponse> =>
    http.post<OnboardingStatusResponse>('/onboarding/retry'),
};
