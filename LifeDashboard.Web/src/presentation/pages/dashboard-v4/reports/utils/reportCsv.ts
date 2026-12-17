import { getExpensePercentage } from './reportCalculations';

export function escapeCsvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function buildMonthlyReportCsv<
  TReport extends {
    year: number;
    month: number;
    totalIncome: number;
    totalExpense: number;
    balance: number;
  },
  TCategory extends { categoryName: string; expense: number },
>(
  report: TReport,
  categories: readonly TCategory[],
): string {
  const rows: (string | number)[][] = [
    ['Year', 'Month', 'Total Income', 'Total Expense', 'Balance'],
    [report.year, report.month, report.totalIncome, report.totalExpense, report.balance],
    [],
    ['Category', 'Amount', 'Percentage'],
    ...categories.map((category) => [
      category.categoryName,
      category.expense,
      getExpensePercentage(category.expense, report.totalExpense),
    ]),
  ];

  return `\uFEFF${rows
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n')}`;
}


export function downloadReportCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);

  try {
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  }
}
