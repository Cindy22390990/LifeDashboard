export type AccountTypeMutationValue = 1 | 2 | 3;

export interface CreateAccountRequestDto {
  name: string;
  type: AccountTypeMutationValue;
  initialBalance: number;
  allowNegativeBalance: boolean;
}

export interface UpdateAccountRequestDto {
  name: string;
  type: AccountTypeMutationValue;
  allowNegativeBalance: boolean;
}

export interface AccountMutationResponseDto {
  id: string;
  name: string;
  type: AccountTypeMutationValue;
  currentBalance: number;
  isSystemAccount: boolean;
  allowNegativeBalance: boolean;
}
