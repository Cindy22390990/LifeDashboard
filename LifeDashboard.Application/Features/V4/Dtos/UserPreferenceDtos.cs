namespace LifeDashboard.Application.Features.V4.Dtos;

/// <summary>Represents the user's Quick Create account preference.</summary>
public sealed record UserPreferenceReadDto(Guid? DefaultExpenseAccountId);

/// <summary>Sets or clears the default Expense account.</summary>
public sealed record SetDefaultExpenseAccountRequestDto
{
    public Guid? DefaultExpenseAccountId { get; init; }
}
