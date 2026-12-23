export interface PreferenceDto {
  defaultExpenseAccountId: string | null;
  defaultExpenseCategoryId: string | null;
}

export interface SetDefaultExpenseCategoryRequestDto {
  defaultExpenseCategoryId: string | null;
}

export interface SetDefaultExpenseAccountRequestDto {
  defaultExpenseAccountId: string | null;
}
