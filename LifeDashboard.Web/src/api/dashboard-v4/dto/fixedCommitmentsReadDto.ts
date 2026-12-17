import type { CommitmentType } from '../../../domain/FixedCommitment';

export interface FixedCommitmentReadDto {
  id: string;
  name: string;
  monthlyAmount: number;
  commitmentType: CommitmentType;
  startMonth: string;
  endMonth: string | null;
  dueDay: number | null;
}

export interface FixedCommitmentSummaryItemDto {
  id: string;
  name: string;
  amount: number;
  dueDay: number | null;
}

export interface FixedCommitmentSummaryDto {
  month: string;
  totalAmount: number;
  items: FixedCommitmentSummaryItemDto[];
}
