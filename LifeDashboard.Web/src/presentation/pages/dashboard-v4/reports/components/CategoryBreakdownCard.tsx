import { DashboardCard } from '../../../../components/dashboard-v4/common/DashboardCard';
import type { CategoryBreakdownViewModel } from '../types/reportViewModels';
import './CategoryBreakdownCard.css';
import './ReportsState.css';

interface CategoryBreakdownCardProps {
  categories: readonly CategoryBreakdownViewModel[];
  emptyMessage: string;
}

export function CategoryBreakdownCard({
  categories,
  emptyMessage,
}: CategoryBreakdownCardProps) {
  return (
    <DashboardCard id="reports-categories" title="支出分類">
      {categories.length === 0 ? (
        <p className="v4-reports-state">{emptyMessage}</p>
      ) : (
        <div className="v4-reports-table-wrap">
          <table className="v4-reports-table">
            <thead>
              <tr>
                <th scope="col">分類</th>
                <th scope="col">支出金額</th>
                <th scope="col">佔比</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <th scope="row">{category.categoryName}</th>
                  <td>
                    {category.expenseLabel}
                  </td>
                  <td>{category.percentageLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardCard>
  );
}
