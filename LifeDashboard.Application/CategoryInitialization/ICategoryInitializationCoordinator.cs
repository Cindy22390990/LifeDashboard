namespace LifeDashboard.Application.CategoryInitialization;

public interface ICategoryInitializationCoordinator
{
    Task InitializeAsync(Guid userId);
}
