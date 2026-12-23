namespace LifeDashboard.Application.Features.V4.Dtos;

/// <summary>Represents the user's default account and category for new expenses.</summary>
public sealed record UserPreferenceReadDto(
    Guid? DefaultExpenseAccountId,
    Guid? DefaultExpenseCategoryId);

/// <summary>Sets or clears the default Expense category.</summary>
public sealed record SetDefaultExpenseCategoryRequestDto
{
    public Guid? DefaultExpenseCategoryId { get; init; }
}

/// <summary>Sets or clears the default Expense account.</summary>
public sealed record SetDefaultExpenseAccountRequestDto
{
    public Guid? DefaultExpenseAccountId { get; init; }
}
