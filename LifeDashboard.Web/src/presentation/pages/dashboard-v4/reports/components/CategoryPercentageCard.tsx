import { DashboardCard } from '../../../../components/dashboard-v4/common/DashboardCard';
import type { CategoryBreakdownViewModel } from '../types/reportViewModels';
import './CategoryPercentageCard.css';
import './ReportsState.css';

interface CategoryPercentageCardProps {
  categories: readonly CategoryBreakdownViewModel[];
  isEmpty: boolean;
  emptyMessage: string;
}

export function CategoryPercentageCard({
  categories,
  isEmpty,
  emptyMessage,
}: CategoryPercentageCardProps) {
  return (
    <DashboardCard id="reports-category-share" title="分類支出佔比">
      {isEmpty ? (
        <p className="v4-reports-state">{emptyMessage}</p>
      ) : (
        <div
          aria-label="分類支出佔比"
          className="v4-reports-category-share"
          role="list"
        >
          {categories.map((category) => (
            <div
              className="v4-reports-category-share__item"
              key={category.id}
              role="listitem"
            >
              <div className="v4-reports-category-share__heading">
                <strong>{category.categoryName}</strong>
                <span>
                  {category.expenseLabel}
                </span>
              </div>
              <div className="v4-reports-category-share__progress">
                <div
                  aria-label={`${category.categoryName} 支出佔比`}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={category.percentage}
                  className="v4-reports-category-share__track"
                  role="progressbar"
                >
                  <span
                    aria-hidden="true"
                    className="v4-reports-category-share__bar"
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
                <strong>{category.percentageLabel}</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardCard>
  );
}
