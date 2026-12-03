using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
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
}
