using LifeDashboard.Application.Models.Queries;

namespace LifeDashboard.Application.Repositories.Interfaces;

public interface IBudgetRadarQueryRepository
{
    Task<BudgetExpenseSummary> GetExpenseSummaryAsync(
        Guid userId,
        DateOnly periodStartDate,
        DateOnly periodEndDate,
        DateOnly asOfDate);

    /// <summary>依分類加總期間支出，排除購物目標與固定支出繳納。</summary>
    Task<IReadOnlyDictionary<Guid, decimal>> GetExpenseByCategoryAsync(
        Guid userId,
        DateOnly periodStartDate,
        DateOnly periodEndDate);

    /// <summary>生活預算的支出：生活、娛樂與未分類，排除購物目標與固定支出繳納。</summary>
    Task<decimal> GetLivingBudgetExpenseAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate);

    Task<DateOnly?> GetFirstTransactionDateAsync(Guid userId);

    Task<GoalPurchaseAggregate?> GetGoalPurchaseAggregateAsync(
        Guid userId,
        DateOnly periodStartDate,
        DateOnly periodEndDate);
}