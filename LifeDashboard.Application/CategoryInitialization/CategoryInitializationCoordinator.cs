using LifeDashboard.Application.CategoryTemplates;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.CategoryInitialization;

public sealed class CategoryInitializationCoordinator : ICategoryInitializationCoordinator
{
    private const int DefaultCatalogVersion = 1;

    private readonly IUserOnboardingRepository _onboardingRepository;
    private readonly ICategoryTemplateCopyService _copyService;

    public CategoryInitializationCoordinator(
        IUserOnboardingRepository onboardingRepository,
        ICategoryTemplateCopyService copyService)
    {
        _onboardingRepository = onboardingRepository;
        _copyService = copyService;
    }

    public async Task InitializeAsync(Guid userId)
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
                await RunCopyAsync(onboarding);
                return;

            default:
                throw new InvalidOperationException(
                    $"不支援的 Category Initialization Status：{onboarding.CategoryInitializationStatus}。");
        }
    }

    private async Task RunCopyAsync(
        LifeDashboard.Domain.Entities.UserOnboarding onboarding)
    {
        var catalogVersion =
            onboarding.CategoryCatalogVersion ?? DefaultCatalogVersion;

        onboarding.StartCategoryInitialization(catalogVersion);

        try
        {
            await _copyService.CopyDefaultCategoriesAsync(onboarding.UserId);
        }
        catch
        {
            onboarding.MarkCategoryInitializationFailed();

            await _onboardingRepository.SaveAsync(
                onboarding,
                CancellationToken.None);

            throw;
        }

        onboarding.CompleteCategoryInitialization();

        await _onboardingRepository.SaveAsync(
            onboarding,
            CancellationToken.None);
    }
}
