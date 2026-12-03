using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Repositories.Interfaces;

public interface IUserOnboardingRepository
{
    Task<UserOnboarding?> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken);

    Task SaveAsync(
        UserOnboarding onboarding,
        CancellationToken cancellationToken);
}
