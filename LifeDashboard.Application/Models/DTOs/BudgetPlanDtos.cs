using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Models.DTOs;

public sealed class CreateBudgetPlanRequest
{
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public decimal BudgetLimit { get; set; }
}

public sealed class UpdateBudgetPlanRequest
{
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public decimal BudgetLimit { get; set; }
}

public sealed class BudgetPlanResponseDto
{
    public Guid Id { get; init; }
    public DateOnly StartDate { get; init; }
    public DateOnly EndDate { get; init; }
    public decimal BudgetLimit { get; init; }
    public BudgetPlanStatus Status { get; init; }
    public DateTime CreatedAt { get; init; }
    public DateTime UpdatedAt { get; init; }
}
