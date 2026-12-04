export type OnboardingStatus =
  | 'Pending'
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
