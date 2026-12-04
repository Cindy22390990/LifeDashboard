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

    public async Task<bool> TryInitializeAsync(
        Guid userId,
        CategoryInitializationStatus expectedStatus,
        CancellationToken cancellationToken)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId 不可為空值。", nameof(userId));
        }

        if (expectedStatus is not (
            CategoryInitializationStatus.Pending or
            CategoryInitializationStatus.RetryableFailure))
        {
            return false;
        }

        var onboarding = await _onboardingRepository.GetByUserIdAsync(
            userId,
            cancellationToken);

        if (onboarding is null)
        {
            throw new InvalidOperationException(
                $"找不到 UserOnboarding：{userId}。");
        }

        if (onboarding.CategoryInitializationStatus != expectedStatus)
        {
            return false;
        }

        var catalogVersion =
            onboarding.CategoryCatalogVersion ?? DefaultCatalogVersion;
        onboarding.StartCategoryInitialization(catalogVersion);

        var claimed = await _onboardingRepository.TryStartCategoryInitializationAsync(
            onboarding,
            expectedStatus,
            cancellationToken);
        if (!claimed)
        {
            return false;
        }

        await RunCopyAsync(onboarding, CancellationToken.None);
        return true;
    }

    private async Task RunCopyAsync(
        LifeDashboard.Domain.Entities.UserOnboarding onboarding,
        CancellationToken cancellationToken)
    {
        try
        {
            await _copyService.CopyDefaultCategoriesAsync(onboarding.UserId);
        }
        catch
        {
            onboarding.MarkCategoryInitializationFailed();

            await _onboardingRepository.SaveAsync(
                onboarding,
                cancellationToken);

            throw;
        }

        onboarding.CompleteCategoryInitialization();

        await _onboardingRepository.SaveAsync(
            onboarding,
            cancellationToken);
    }
}
