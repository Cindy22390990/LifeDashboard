import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';

export interface SetFixedCommitmentPaidVariables {
  id: string;
  paid: boolean;
  /** 本地日期 yyyy-MM-dd；取消時只使用其月份。 */
  date: string;
}

export function useSetFixedCommitmentPaidMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, SetFixedCommitmentPaidVariables>({
    mutationFn: ({ id, paid, date }) =>
      paid
        ? dashboardV4Client.payFixedCommitment(id, date)
        : dashboardV4Client.undoFixedCommitmentPayment(id, date.slice(0, 7)),
    onSuccess: () => invalidateAfterTransactionWrite(queryClient),
  });
}
