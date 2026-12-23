using LifeDashboard.Application.Models.Queries;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LifeDashboard.Infrastructure.Repositories;

public sealed class BudgetRadarQueryRepository : IBudgetRadarQueryRepository
{
    private readonly LifeDashboardDbContext _context;

    public BudgetRadarQueryRepository(LifeDashboardDbContext context)
    {
        _context = context;
    }

    public async Task<BudgetExpenseSummary> GetExpenseSummaryAsync(
        Guid userId,
        DateOnly periodStartDate,
        DateOnly periodEndDate,
        DateOnly asOfDate)
    {
        var expenses = GetBudgetExpenses(userId, periodStartDate, periodEndDate);

        var periodLivingExpense = await expenses
            .Where(transaction =>
                transaction.CategoryEntity != null &&
                transaction.CategoryEntity.BucketType == BucketType.Living)
            .SumAsync(transaction => (decimal?)transaction.Amount) ?? 0m;

        var todayLivingExpense = await expenses
            .Where(transaction =>
                transaction.TransactionDate == asOfDate &&
                transaction.CategoryEntity != null &&
                transaction.CategoryEntity.BucketType == BucketType.Living)
            .SumAsync(transaction => (decimal?)transaction.Amount) ?? 0m;

        var uncategorizedExpenseTotal = await expenses
            .Where(transaction => transaction.CategoryId == null)
            .SumAsync(transaction => (decimal?)transaction.Amount) ?? 0m;
        var uncategorizedExpenseCount = await expenses
            .Where(transaction => transaction.CategoryId == null)
            .CountAsync();

        return new BudgetExpenseSummary(
            periodLivingExpense,
            todayLivingExpense,
            uncategorizedExpenseTotal,
            uncategorizedExpenseCount);
    }

    public async Task<IReadOnlyDictionary<Guid, decimal>> GetExpenseByCategoryAsync(
        Guid userId,
        DateOnly periodStartDate,
        DateOnly periodEndDate)
    {
        return await GetBudgetExpenses(userId, periodStartDate, periodEndDate)
            .Where(transaction => transaction.CategoryId.HasValue)
            .GroupBy(transaction => transaction.CategoryId!.Value)
            .Select(group => new
            {
                CategoryId = group.Key,
                Total = group.Sum(transaction => transaction.Amount)
            })
            .ToDictionaryAsync(item => item.CategoryId, item => item.Total);
    }

    public async Task<decimal> GetLivingBudgetExpenseAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate)
    {
        return await GetBudgetExpenses(userId, startDate, endDate)
            .Where(transaction =>
                transaction.CategoryEntity == null ||
                transaction.CategoryEntity.BucketType == BucketType.Living ||
                transaction.CategoryEntity.BucketType == BucketType.Entertainment)
            .SumAsync(transaction => (decimal?)transaction.Amount) ?? 0m;
    }

    public Task<DateOnly?> GetFirstTransactionDateAsync(Guid userId)
    {
        return _context.Transactions
            .Where(transaction => transaction.UserId == userId)
            .MinAsync(transaction => (DateOnly?)transaction.TransactionDate);
    }

    private IQueryable<Transaction> GetBudgetExpenses(
        Guid userId,
        DateOnly periodStartDate,
        DateOnly periodEndDate)
    {
        return _context.Transactions
            .AsNoTracking()
            .Where(transaction =>
                transaction.UserId == userId &&
                transaction.Type == TransactionType.Expense &&
                transaction.TransactionDate >= periodStartDate &&
                transaction.TransactionDate <= periodEndDate &&
                // 固定支出已由固定支出總額扣除，避免重複計算。
                transaction.FixedCommitmentId == null)
            .Where(transaction => !transaction.GoalId.HasValue ||
                !_context.Goals.Any(goal =>
                    goal.Id == transaction.GoalId &&
                    goal.UserId == userId &&
                    goal.GoalType == GoalType.Purchase));
    }

    public async Task<GoalPurchaseAggregate?> GetGoalPurchaseAggregateAsync(
        Guid userId,
        DateOnly periodStartDate,
        DateOnly periodEndDate)
    {
        var purchaseExpenses = _context.Transactions
            .AsNoTracking()
            .Where(transaction =>
                transaction.UserId == userId &&
                transaction.Type == TransactionType.Expense &&
                transaction.TransactionDate >= periodStartDate &&
                transaction.TransactionDate <= periodEndDate &&
                transaction.GoalId.HasValue)
            .Where(transaction => _context.Goals.Any(goal =>
                goal.Id == transaction.GoalId &&
                goal.UserId == userId &&
                goal.GoalType == GoalType.Purchase));

        var aggregate = await purchaseExpenses
            .GroupBy(_ => 1)
            .Select(group => new
            {
                ExpenseTotal = group.Sum(transaction => transaction.Amount),
                TransactionCount = group.Count()
            })
            .SingleOrDefaultAsync();

        return aggregate is null
            ? new GoalPurchaseAggregate(0m, 0)
            : new GoalPurchaseAggregate(aggregate.ExpenseTotal, aggregate.TransactionCount);
    }

}