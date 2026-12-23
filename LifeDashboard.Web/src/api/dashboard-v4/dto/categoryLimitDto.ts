import type { CategoryReadBucketType } from './categoriesReadDto';

export interface CategoryLimitItemDto {
  categoryId: string;
  name: string;
  icon: string;
  bucketType: CategoryReadBucketType;
  /** null 代表未設個別上限。 */
  limit: number | null;
  spent: number;
}

export interface CategoryLimitsReadDto {
  periodStartDate: string;
  periodEndDate: string;
  items: CategoryLimitItemDto[];
}

export interface CategoryLimitSuggestionsDto {
  completedPeriods: number;
  requiredPeriods: number;
  startDate: string;
  endDate: string;
  items: { categoryId: string; average: number; suggested: number }[];
}

export interface UpdateCategoryLimitsRequestDto {
  items: { categoryId: string; limit: number | null }[];
}
