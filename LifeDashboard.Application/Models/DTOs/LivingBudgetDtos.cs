using System.ComponentModel.DataAnnotations;

namespace LifeDashboard.Application.Models.DTOs;

/// <summary>
/// 生活預算。未啟用時 ExpectedIncome 與 LivingLimit 為 null；
/// 今日相關欄位只在檢視本期且已啟用時有值。
/// </summary>
public sealed record LivingBudgetReadDto(
    bool IsEnabled,
    int Payday,
    DateOnly PeriodStartDate,
    DateOnly PeriodEndDate,
    bool IsCurrentPeriod,
    decimal? ExpectedIncome,
    decimal? LivingLimit,
    decimal FixedCommitmentTotal,
    decimal Spent,
    int UncategorizedCount,
    decimal UncategorizedAmount,
    int? RemainingDays,
    decimal? TodaySuggested,
    decimal? TodaySpent);

public sealed record EnableLivingBudgetDto
{
    [Range(1, 31)]
    public int Payday { get; init; }
    public decimal ExpectedIncome { get; init; }
    public decimal LivingLimit { get; init; }
}

/// <summary>滿 3 個完整週期才會有 Items。</summary>
public sealed record CategoryLimitSuggestionsDto(
    int CompletedPeriods,
    int RequiredPeriods,
    DateOnly StartDate,
    DateOnly EndDate,
    IReadOnlyList<CategoryLimitSuggestionItemDto> Items);

public sealed record CategoryLimitSuggestionItemDto(
    Guid CategoryId,
    decimal Average,
    decimal Suggested);
