using LifeDashboard.Application.Interfaces;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;
using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Services;

public sealed class BudgetPlanService : IBudgetPlanService
{
    private readonly IBudgetPlanRepository _budgetPlanRepository;
    private readonly IUnitOfWork _unitOfWork;

    public BudgetPlanService(
        IBudgetPlanRepository budgetPlanRepository,
        IUnitOfWork unitOfWork)
    {
        _budgetPlanRepository = budgetPlanRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<BudgetPlanResponseDto> CreateBudgetPlanAsync(
        Guid userId,
        CreateBudgetPlanRequest request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        ValidateDetails(request.StartDate, request.EndDate, request.BudgetLimit);

        var budgetPlan = new BudgetPlan(
            userId,
            request.StartDate,
            request.EndDate,
            request.BudgetLimit);

        await _budgetPlanRepository.AddAsync(budgetPlan, cancellationToken);
        await _unitOfWork.SaveChangesAsync();

        return ToResponseDto(budgetPlan);
    }

    public async Task<BudgetPlanResponseDto> UpdateBudgetPlanAsync(
        Guid id,
        Guid userId,
        UpdateBudgetPlanRequest request,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        var budgetPlan = await GetOwnedBudgetPlanAsync(id, userId, cancellationToken);
        ValidateDetails(request.StartDate, request.EndDate, request.BudgetLimit);
        budgetPlan.UpdateDetails(
            request.StartDate,
            request.EndDate,
            request.BudgetLimit);

        await _unitOfWork.SaveChangesAsync();
        return ToResponseDto(budgetPlan);
    }

    public async Task DeleteBudgetPlanAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var budgetPlan = await GetOwnedBudgetPlanAsync(id, userId, cancellationToken);
        _budgetPlanRepository.Remove(budgetPlan);
        await _unitOfWork.SaveChangesAsync();
    }

    public async Task<BudgetPlanResponseDto> GetBudgetPlanByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var budgetPlan = await GetOwnedBudgetPlanAsync(id, userId, cancellationToken);
        return ToResponseDto(budgetPlan);
    }

    public async Task<IReadOnlyList<BudgetPlanResponseDto>> GetBudgetPlansAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var budgetPlans = await _budgetPlanRepository.GetAllByUserAsync(
            userId,
            cancellationToken);

        return budgetPlans.Select(ToResponseDto).ToArray();
    }

    private async Task<BudgetPlan> GetOwnedBudgetPlanAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken)
    {
        return await _budgetPlanRepository.GetByIdAsync(id, userId, cancellationToken)
            ?? throw new KeyNotFoundException("找不到指定的預算計畫。");
    }

    private static void ValidateDetails(
        DateOnly startDate,
        DateOnly endDate,
        decimal budgetLimit)
    {
        if (startDate == default)
        {
            throw new ArgumentException("開始日期不可為預設值。", nameof(startDate));
        }

        if (endDate == default)
        {
            throw new ArgumentException("結束日期不可為預設值。", nameof(endDate));
        }

        if (startDate > endDate)
        {
            throw new ArgumentException("結束日期不可早於開始日期。", nameof(endDate));
        }

        if (budgetLimit < 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(budgetLimit),
                "預算上限不可小於 0。");
        }

        if (budgetLimit > 9999999999999999.99m)
        {
            throw new ArgumentOutOfRangeException(
                nameof(budgetLimit),
                "預算上限超出 decimal(18,2) 可儲存範圍。");
        }

        if (decimal.Round(budgetLimit, 2) != budgetLimit)
        {
            throw new ArgumentOutOfRangeException(
                nameof(budgetLimit),
                "預算上限最多允許 2 位小數。");
        }
    }

    private static BudgetPlanResponseDto ToResponseDto(BudgetPlan budgetPlan)
    {
        return new BudgetPlanResponseDto
        {
            Id = budgetPlan.Id,
            StartDate = budgetPlan.StartDate,
            EndDate = budgetPlan.EndDate,
            BudgetLimit = budgetPlan.BudgetLimit,
            Status = budgetPlan.Status,
            CreatedAt = budgetPlan.CreatedAt,
            UpdatedAt = budgetPlan.UpdatedAt
        };
    }
}
