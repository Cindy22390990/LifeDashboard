import type { CategoryReadBucketType } from './categoriesReadDto';

export interface CreateCategoryRequestDto {
  name: string;
  icon: string;
  bucketType: CategoryReadBucketType;
  supportsExpense: boolean;
  supportsIncome: boolean;
}

export type UpdateCategoryRequestDto = CreateCategoryRequestDto;

export interface CategoryMutationResponseDto {
  id: string;
  name: string;
  icon: string;
  bucketType: CategoryReadBucketType;
  supportsExpense: boolean;
  supportsIncome: boolean;
  createdAt: string;
}
