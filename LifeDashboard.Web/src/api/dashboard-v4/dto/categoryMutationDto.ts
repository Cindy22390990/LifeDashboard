import type { CategoryReadBucketType } from './categoriesReadDto';

export interface CreateCategoryRequestDto {
  name: string;
  icon: string;
  bucketType: CategoryReadBucketType;
  supportsExpense: boolean;
  supportsIncome: boolean;
}

export type UpdateCategoryRequestDto = CreateCategoryRequestDto;
