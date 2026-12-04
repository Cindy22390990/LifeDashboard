namespace LifeDashboard.Application.Onboarding;

public interface IOnboardingOrchestrator
{
    Task<OnboardingStatusDto> InitializeAsync(
        Guid userId,
        CancellationToken cancellationToken);

    Task<OnboardingStatusDto> RetryAsync(
        Guid userId,
        CancellationToken cancellationToken);

    Task<OnboardingStatusDto> GetStatusAsync(
        Guid userId,
        CancellationToken cancellationToken);
}

public sealed record OnboardingStatusDto(
    string Status,
    int? CatalogVersion,
    bool CanRetry,
    bool Initialized);
