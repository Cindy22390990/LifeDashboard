using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Repositories.Interfaces;

public interface IUserOnboardingRepository
{
    Task<UserOnboarding?> GetByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken);

    Task SaveAsync(
        UserOnboarding onboarding,
        CancellationToken cancellationToken);

    Task<bool> TryStartCategoryInitializationAsync(
        UserOnboarding onboarding,
        CategoryInitializationStatus expectedStatus,
        CancellationToken cancellationToken);
}
