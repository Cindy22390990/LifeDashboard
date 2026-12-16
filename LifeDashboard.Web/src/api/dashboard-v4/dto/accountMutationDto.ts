import type { AccountIconKey } from '../../../domain/accountIcons';

export type AccountTypeMutationValue = 1 | 2 | 3;

export interface CreateAccountRequestDto {
  name: string;
  type: AccountTypeMutationValue;
  initialBalance: number;
  allowNegativeBalance: boolean;
  iconKey?: AccountIconKey | null;
}

export interface UpdateAccountRequestDto {
  name: string;
  type: AccountTypeMutationValue;
  allowNegativeBalance: boolean;
  iconKey?: AccountIconKey | null;
}

export interface AccountMutationResponseDto {
  id: string;
  name: string;
  type: AccountTypeMutationValue;
  currentBalance: number;
  isSystemAccount: boolean;
  allowNegativeBalance: boolean;
  iconKey?: AccountIconKey | null;
  isDisabled: boolean;
}
