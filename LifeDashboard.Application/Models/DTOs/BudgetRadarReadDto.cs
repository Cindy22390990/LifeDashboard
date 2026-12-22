namespace LifeDashboard.Application.Models.DTOs;

/// <summary>
/// Provides Budget Radar values backed by recorded transactions and active
/// fixed commitments, plus the legacy Radar values retained for compatibility.
/// </summary>
public sealed record BudgetRadarReadDto(
    DateOnly AsOfDate,
    DateOnly PeriodStartDate,
    DateOnly PeriodEndDate,
    decimal RecordedIncome,
    decimal FixedCommitmentTotal,
    IReadOnlyList<BudgetRadarFixedCommitmentDto> ActiveFixedCommitments,
    decimal PeriodLivingExpense,
    int UncategorizedExpenseCount,
    decimal? GoalPurchaseExpenseTotal,
    int? GoalPurchaseCount,
    decimal DailySafeLimit,
    decimal TodaySpent,
    decimal TodayRemaining,
    int RemainingDays,
    decimal TotalLivingBudget,
    decimal RemainingLivingBudget,
    decimal UncategorizedExpenseAmount);

/// <summary>Describes an active fixed commitment included in the period total.</summary>
public sealed record BudgetRadarFixedCommitmentDto(
    Guid Id,
    string Name,
    decimal MonthlyAmount,
    DateOnly StartMonth,
    DateOnly? EndMonth);
