/** GET /api/goals */
export interface GoalReadDto {
  id: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  tier: 1 | 2 | 3;
  goalType: 1 | 2;
  status: 1 | 2;
  note: string;
  completedDate: string | null;
  targetMonth?: string | null;
}
