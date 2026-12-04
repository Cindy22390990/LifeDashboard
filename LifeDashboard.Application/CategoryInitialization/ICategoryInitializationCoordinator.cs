using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.CategoryInitialization;

public interface ICategoryInitializationCoordinator
{
    Task<bool> TryInitializeAsync(
        Guid userId,
        CategoryInitializationStatus expectedStatus,
        CancellationToken cancellationToken);
}
