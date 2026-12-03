namespace LifeDashboard.Application.Onboarding;

public interface IOnboardingOrchestrator
{
    Task EnsureInitializedAsync(Guid userId);

    Task<OnboardingStatusDto> GetStatusAsync(Guid userId);
}

public sealed record OnboardingStatusDto(
    string Status,
    int? CatalogVersion,
    bool CanRetry,
    bool Initialized);
