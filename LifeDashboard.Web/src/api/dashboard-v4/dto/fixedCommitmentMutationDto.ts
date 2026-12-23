import type { CommitmentType } from '../../../domain/FixedCommitment';

export interface CreateFixedCommitmentRequestDto {
  name: string;
  monthlyAmount: number;
  commitmentType: CommitmentType;
  startMonth: string;
  endMonth: string | null;
  dueDay: number | null;
  accountId?: string | null;
}

export type UpdateFixedCommitmentRequestDto = CreateFixedCommitmentRequestDto;
