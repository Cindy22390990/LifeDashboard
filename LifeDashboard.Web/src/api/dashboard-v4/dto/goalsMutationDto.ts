export type GoalTierMutationValue = 1 | 2 | 3;
export type GoalTypeMutationValue = 1 | 2;

/** POST /api/goals */
export interface CreateGoalRequestDto {
  name: string;
  targetAmount: number;
  tier: GoalTierMutationValue;
  goalType: GoalTypeMutationValue;
  note: string;
  targetMonth?: string | null;
}

/** PUT /api/goals/{id} */
export interface UpdateGoalRequestDto {
  name: string;
  targetAmount: number;
  tier: GoalTierMutationValue;
  goalType: GoalTypeMutationValue;
  note: string;
  targetMonth?: string | null;
}

/** POST /api/goals/{id}/deposit */
export interface GoalDepositRequestDto {
  amount: number;
  fromAccountId: string;
  toAccountId: string;
  note: string;
}

/** POST /api/goals/{id}/purchase */
export interface GoalPurchaseRequestDto {
  actualAmount: number;
  accountId: string;
  categoryId: string;
  note: string;
}
