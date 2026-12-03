export type OnboardingStatus =
  | 'Completed'
  | 'NotRequired'
  | 'InProgress'
  | 'RetryableFailure';

export interface OnboardingStatusResponse {
  status: OnboardingStatus;
  catalogVersion: number | null;
  initialized: boolean;
  canRetry: boolean;
}

export interface OnboardingRetryResponse {
  success: boolean;
  initializationStatus: string;
}
