using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LifeDashboard.Infrastructure.Repositories;

public sealed class UserOnboardingRepository : IUserOnboardingRepository
{
    private readonly LifeDashboardDbContext _context;

    public UserOnboardingRepository(LifeDashboardDbContext context)
    {
        _context = context;
    }

    public Task<UserOnboarding?> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        return _context.UserOnboardings
            .AsNoTracking()
            .FirstOrDefaultAsync(
                onboarding => onboarding.UserId == userId,
                cancellationToken);
    }

    public async Task SaveAsync(
        UserOnboarding onboarding,
        CancellationToken cancellationToken)
    {
        var existing = await _context.UserOnboardings
            .FirstOrDefaultAsync(
                item => item.UserId == onboarding.UserId,
                cancellationToken);

        if (existing is null)
        {
            await _context.UserOnboardings.AddAsync(
                onboarding,
                cancellationToken);
        }
        else
        {
            _context.Entry(existing).CurrentValues.SetValues(onboarding);
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> TryStartCategoryInitializationAsync(
        UserOnboarding onboarding,
        CategoryInitializationStatus expectedStatus,
        CancellationToken cancellationToken)
    {
        var updatedRows = await _context.UserOnboardings
            .Where(item =>
                item.UserId == onboarding.UserId &&
                item.CategoryInitializationStatus == expectedStatus)
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(
                        item => item.CategoryInitializationStatus,
                        onboarding.CategoryInitializationStatus)
                    .SetProperty(
                        item => item.CategoryCatalogVersion,
                        onboarding.CategoryCatalogVersion)
                    .SetProperty(item => item.StartedAtUtc, onboarding.StartedAtUtc)
                    .SetProperty(item => item.CompletedAtUtc, onboarding.CompletedAtUtc)
                    .SetProperty(item => item.LastAttemptAtUtc, onboarding.LastAttemptAtUtc)
                    .SetProperty(item => item.UpdatedAtUtc, onboarding.UpdatedAtUtc),
                cancellationToken);

        return updatedRows == 1;
    }
}
