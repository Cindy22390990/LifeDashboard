import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { CreateCategoryRequestDto } from '../../api/dashboard-v4/dto/categoryMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import type { CategoryReadItemDto } from '../../api/dashboard-v4/dto/categoriesReadDto';

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    CategoryReadItemDto,
    ApiError,
    CreateCategoryRequestDto
  >({
    mutationFn: (request) => dashboardV4Client.createCategory(request),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: dashboardV4Keys.categories.all(),
      }),
  });
}
