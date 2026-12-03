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

    public async Task EnsureInitializedAsync(Guid userId)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId 不可為空值。", nameof(userId));
        }

        var onboarding = await _onboardingRepository.GetByUserIdAsync(
            userId,
            CancellationToken.None);

        if (onboarding is null)
        {
            throw new InvalidOperationException(
                $"找不到 UserOnboarding：{userId}。");
        }

        switch (onboarding.CategoryInitializationStatus)
        {
            case CategoryInitializationStatus.NotRequired:
            case CategoryInitializationStatus.Completed:
                return;

            case CategoryInitializationStatus.InProgress:
            case CategoryInitializationStatus.RetryableFailure:
                await _categoryCoordinator.InitializeAsync(userId);
                return;

            default:
                throw new InvalidOperationException(
                    $"不支援的 Category Initialization Status：{onboarding.CategoryInitializationStatus}。");
        }
    }

    public async Task<OnboardingStatusDto> GetStatusAsync(Guid userId)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId 不可為空值。", nameof(userId));
        }

        var onboarding = await _onboardingRepository.GetByUserIdAsync(
            userId,
            CancellationToken.None);

        if (onboarding is null)
        {
            throw new InvalidOperationException(
                $"找不到 UserOnboarding：{userId}。");
        }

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
            _ => throw new InvalidOperationException(
                $"不支援的 Category Initialization Status：{onboarding.CategoryInitializationStatus}。")
        };
    }
}
