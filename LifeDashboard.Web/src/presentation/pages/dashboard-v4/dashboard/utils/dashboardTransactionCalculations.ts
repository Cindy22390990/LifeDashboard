interface TransactionPage<T> {
  items?: readonly T[] | null;
}

export function flattenTransactionPages<T>(
  pages: readonly TransactionPage<T>[],
): T[] {
  return pages.flatMap((page) => page.items ?? []);
}
