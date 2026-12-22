using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LifeDashboard.Infrastructure.Repositories;

public class BudgetPlanRepository : IBudgetPlanRepository
{
    private readonly LifeDashboardDbContext _context;

    public BudgetPlanRepository(LifeDashboardDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<BudgetPlan>> GetAllByUserAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        return await _context.BudgetPlans
            .AsNoTracking()
            .Where(plan => plan.UserId == userId)
            .OrderBy(plan => plan.StartDate)
            .ThenBy(plan => plan.EndDate)
            .ThenBy(plan => plan.CreatedAt)
            .ThenBy(plan => plan.Id)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<BudgetPlan>> GetActiveByUserAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        return await _context.BudgetPlans
            .AsNoTracking()
            .Where(plan => plan.UserId == userId && plan.Status == BudgetPlanStatus.Active)
            .OrderBy(plan => plan.StartDate)
            .ThenBy(plan => plan.EndDate)
            .ToListAsync(cancellationToken);
    }

    public Task<bool> ExistsOverlapAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate,
        Guid? excludingBudgetPlanId,
        CancellationToken cancellationToken)
    {
        return _context.BudgetPlans
            .AnyAsync(
                plan =>
                    plan.UserId == userId &&
                    plan.Status == BudgetPlanStatus.Active &&
                    plan.StartDate <= endDate &&
                    startDate <= plan.EndDate &&
                    (excludingBudgetPlanId == null || plan.Id != excludingBudgetPlanId),
                cancellationToken);
    }

    public async Task<IReadOnlyList<BudgetPlan>> GetActiveAsync(
        Guid userId,
        DateOnly asOfDate,
        CancellationToken cancellationToken)
    {
        return await _context.BudgetPlans
            .AsNoTracking()
            .Where(plan =>
                plan.UserId == userId &&
                plan.Status == BudgetPlanStatus.Active &&
                plan.StartDate <= asOfDate &&
                asOfDate <= plan.EndDate)
            .OrderBy(plan => plan.StartDate)
            .ThenBy(plan => plan.EndDate)
            .ThenBy(plan => plan.Id)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<BudgetPlan>> FindByPeriodAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken)
    {
        return await _context.BudgetPlans
            .AsNoTracking()
            .Where(plan =>
                plan.UserId == userId &&
                plan.StartDate <= endDate &&
                startDate <= plan.EndDate)
            .OrderBy(plan => plan.StartDate)
            .ThenBy(plan => plan.EndDate)
            .ThenBy(plan => plan.CreatedAt)
            .ThenBy(plan => plan.Id)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<BudgetPlan>> GetByPeriodAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken)
    {
        return await _context.BudgetPlans
            .AsNoTracking()
            .Where(plan =>
                plan.UserId == userId &&
                plan.StartDate == startDate &&
                plan.EndDate == endDate)
            .OrderBy(plan => plan.CreatedAt)
            .ThenBy(plan => plan.Id)
            .ToListAsync(cancellationToken);
    }

    public Task<BudgetPlan?> GetByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken)
    {
        return _context.BudgetPlans.FirstOrDefaultAsync(
            plan => plan.Id == id && plan.UserId == userId,
            cancellationToken);
    }

    public async Task AddAsync(
        BudgetPlan budgetPlan,
        CancellationToken cancellationToken)
    {
        await _context.BudgetPlans.AddAsync(budgetPlan, cancellationToken);
    }

    public void Remove(BudgetPlan budgetPlan)
    {
        _context.BudgetPlans.Remove(budgetPlan);
    }
}
