using LifeDashboard.Application.CategoryInitialization;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Onboarding;

public sealed class OnboardingOrchestrator : IOnboardingOrchestrator
{
    private readonly IUserOnboardingRepository _onboardingRepository;
    private readonly ICategoryInitializationCoordinator _categoryCoordinator;

    public OnboardingOrchestrator(
        IUserOnboardingRepository onboardingRepository,
        ICategoryInitializationCoordinator categoryCoordinator)
    {
        _onboardingRepository = onboardingRepository;
        _categoryCoordinator = categoryCoordinator;
    }

    public async Task<OnboardingStatusDto> InitializeAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var onboarding = await GetOnboardingAsync(userId, cancellationToken);
        if (onboarding.CategoryInitializationStatus == CategoryInitializationStatus.Pending)
        {
            await _categoryCoordinator.TryInitializeAsync(
                userId,
                CategoryInitializationStatus.Pending,
                cancellationToken);
        }

        return await GetStatusAsync(userId, cancellationToken);
    }

    public async Task<OnboardingStatusDto> RetryAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var onboarding = await GetOnboardingAsync(userId, cancellationToken);
        if (onboarding.CategoryInitializationStatus == CategoryInitializationStatus.RetryableFailure)
        {
            await _categoryCoordinator.TryInitializeAsync(
                userId,
                CategoryInitializationStatus.RetryableFailure,
                cancellationToken);
        }

        return await GetStatusAsync(userId, cancellationToken);
    }

    public async Task<OnboardingStatusDto> GetStatusAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var onboarding = await GetOnboardingAsync(userId, cancellationToken);

        return MapStatus(onboarding);
    }

    private async Task<LifeDashboard.Domain.Entities.UserOnboarding> GetOnboardingAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId 不可為空值。", nameof(userId));
        }

        var onboarding = await _onboardingRepository.GetByUserIdAsync(userId, cancellationToken);

        if (onboarding is null)
        {
            throw new InvalidOperationException(
                $"找不到 UserOnboarding：{userId}。");
        }

        return onboarding;
    }

    private static OnboardingStatusDto MapStatus(
        LifeDashboard.Domain.Entities.UserOnboarding onboarding)
    {
        return onboarding.CategoryInitializationStatus switch
        {
            CategoryInitializationStatus.Completed => new OnboardingStatusDto(
                nameof(CategoryInitializationStatus.Completed),
                onboarding.CategoryCatalogVersion,
                CanRetry: false,
                Initialized: true),
            CategoryInitializationStatus.NotRequired => new OnboardingStatusDto(
                nameof(CategoryInitializationStatus.NotRequired),
                onboarding.CategoryCatalogVersion,
                CanRetry: false,
                Initialized: true),
            CategoryInitializationStatus.InProgress => new OnboardingStatusDto(
                nameof(CategoryInitializationStatus.InProgress),
                onboarding.CategoryCatalogVersion,
                CanRetry: false,
                Initialized: false),
            CategoryInitializationStatus.RetryableFailure => new OnboardingStatusDto(
                nameof(CategoryInitializationStatus.RetryableFailure),
                onboarding.CategoryCatalogVersion,
                CanRetry: true,
                Initialized: false),
            CategoryInitializationStatus.Pending => new OnboardingStatusDto(
                nameof(CategoryInitializationStatus.Pending),
                onboarding.CategoryCatalogVersion,
                CanRetry: false,
                Initialized: false),
            _ => throw new InvalidOperationException(
                $"不支援的 Category Initialization Status：{onboarding.CategoryInitializationStatus}。")
        };
    }
}
