export interface ExpenseCategory {
  expense: number;
}

export function getExpenseCategoriesByAmount<T extends ExpenseCategory>(
  categories: readonly T[],
): T[] {
  return categories
    .filter((category) => category.expense > 0)
    .sort((a, b) => b.expense - a.expense);
}

export function getLeadingExpenseCategory<T extends ExpenseCategory>(
  categories: readonly T[],
): T | undefined {
  return getExpenseCategoriesByAmount(categories)[0];
}
