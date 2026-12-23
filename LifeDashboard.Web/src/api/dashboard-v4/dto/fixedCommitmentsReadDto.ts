import type { CommitmentType } from '../../../domain/FixedCommitment';

export interface FixedCommitmentReadDto {
  id: string;
  name: string;
  monthlyAmount: number;
  commitmentType: CommitmentType;
  startMonth: string;
  endMonth: string | null;
  dueDay: number | null;
  accountId?: string | null;
}

export interface FixedCommitmentSummaryItemDto {
  id: string;
  name: string;
  amount: number;
  dueDay: number | null;
  isPaid?: boolean;
}

export interface FixedCommitmentSummaryDto {
  month: string;
  totalAmount: number;
  paidAmount: number;
  paidCount: number;
  pendingAmount: number;
  pendingCount: number;
  items: FixedCommitmentSummaryItemDto[];
}
