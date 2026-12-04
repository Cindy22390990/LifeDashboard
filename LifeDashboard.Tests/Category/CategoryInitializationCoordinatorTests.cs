using LifeDashboard.Application.CategoryInitialization;
using LifeDashboard.Application.CategoryTemplates;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using Moq;

namespace LifeDashboard.Tests.CategoryTemplates;

public sealed class CategoryInitializationCoordinatorTests
{
    [Fact]
    public async Task InitializeAsync_claims_pending_before_copy_and_completes()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        var repository = CreateRepository(onboarding, claimSucceeded: true);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        copyService
            .Setup(service => service.CopyDefaultCategoriesAsync(userId))
            .ReturnsAsync(Array.Empty<Category>());
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var started = await coordinator.TryInitializeAsync(
            userId,
            CategoryInitializationStatus.Pending,
            CancellationToken.None);

        Assert.True(started);
        Assert.Equal(
            CategoryInitializationStatus.Completed,
            onboarding.CategoryInitializationStatus);
        Assert.Equal(1, onboarding.CategoryCatalogVersion);
        Assert.NotNull(onboarding.CompletedAtUtc);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(userId),
            Times.Once);
        repository.Verify(
            repo => repo.TryStartCategoryInitializationAsync(
                onboarding,
                CategoryInitializationStatus.Pending,
                It.IsAny<CancellationToken>()),
            Times.Once);
        repository.Verify(
            repo => repo.SaveAsync(onboarding, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task InitializeAsync_does_not_copy_when_claim_is_lost()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        var repository = CreateRepository(onboarding, claimSucceeded: false);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var started = await coordinator.TryInitializeAsync(
            userId,
            CategoryInitializationStatus.Pending,
            CancellationToken.None);

        Assert.False(started);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(It.IsAny<Guid>()),
            Times.Never);
        repository.Verify(
            repo => repo.SaveAsync(It.IsAny<UserOnboarding>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task InitializeAsync_does_not_claim_in_progress()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.StartCategoryInitialization(1);
        var repository = CreateRepository(onboarding, claimSucceeded: true);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var started = await coordinator.TryInitializeAsync(
            userId,
            CategoryInitializationStatus.InProgress,
            CancellationToken.None);

        Assert.False(started);
        repository.Verify(
            repo => repo.TryStartCategoryInitializationAsync(
                It.IsAny<UserOnboarding>(),
                It.IsAny<CategoryInitializationStatus>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(It.IsAny<Guid>()),
            Times.Never);
    }

    [Fact]
    public async Task InitializeAsync_completed_does_not_copy()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.StartCategoryInitialization(1);
        onboarding.CompleteCategoryInitialization();
        var repository = CreateRepository(onboarding, claimSucceeded: true);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var started = await coordinator.TryInitializeAsync(
            userId,
            CategoryInitializationStatus.Pending,
            CancellationToken.None);

        Assert.False(started);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(It.IsAny<Guid>()),
            Times.Never);
        repository.Verify(
            repo => repo.SaveAsync(It.IsAny<UserOnboarding>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task InitializeAsync_not_required_does_not_copy()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.MarkNotRequired();
        var repository = CreateRepository(onboarding, claimSucceeded: true);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var started = await coordinator.TryInitializeAsync(
            userId,
            CategoryInitializationStatus.Pending,
            CancellationToken.None);

        Assert.False(started);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(It.IsAny<Guid>()),
            Times.Never);
        repository.Verify(
            repo => repo.SaveAsync(It.IsAny<UserOnboarding>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task InitializeAsync_failed_state_retries_then_completes()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.StartCategoryInitialization(1);
        onboarding.MarkCategoryInitializationFailed();
        var repository = CreateRepository(onboarding, claimSucceeded: true);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        copyService
            .Setup(service => service.CopyDefaultCategoriesAsync(userId))
            .ReturnsAsync(Array.Empty<Category>());
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var started = await coordinator.TryInitializeAsync(
            userId,
            CategoryInitializationStatus.RetryableFailure,
            CancellationToken.None);

        Assert.True(started);
        Assert.Equal(
            CategoryInitializationStatus.Completed,
            onboarding.CategoryInitializationStatus);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(userId),
            Times.Once);
    }

    [Fact]
    public async Task InitializeAsync_copy_throw_marks_failed_and_rethrows()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        var repository = CreateRepository(onboarding, claimSucceeded: true);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var expectedException = new InvalidOperationException("copy failed");
        copyService
            .Setup(service => service.CopyDefaultCategoriesAsync(userId))
            .ThrowsAsync(expectedException);
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var thrown = await Assert.ThrowsAsync<InvalidOperationException>(
            () => coordinator.TryInitializeAsync(
                userId,
                CategoryInitializationStatus.Pending,
                CancellationToken.None));

        Assert.Same(expectedException, thrown);
        Assert.Equal(
            CategoryInitializationStatus.RetryableFailure,
            onboarding.CategoryInitializationStatus);
        repository.Verify(
            repo => repo.SaveAsync(onboarding, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task InitializeAsync_missing_record_throws()
    {
        var userId = Guid.NewGuid();
        var repository = new Mock<IUserOnboardingRepository>();
        repository
            .Setup(repo => repo.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((UserOnboarding?)null);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => coordinator.TryInitializeAsync(
                userId,
                CategoryInitializationStatus.Pending,
                CancellationToken.None));

        Assert.Contains("找不到 UserOnboarding", exception.Message);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(It.IsAny<Guid>()),
            Times.Never);
    }

    private static Mock<IUserOnboardingRepository> CreateRepository(
        UserOnboarding onboarding,
        bool claimSucceeded)
    {
        var repository = new Mock<IUserOnboardingRepository>();
        repository
            .Setup(repo => repo.GetByUserIdAsync(
                onboarding.UserId,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(onboarding);
        repository
            .Setup(repo => repo.TryStartCategoryInitializationAsync(
                onboarding,
                It.IsAny<CategoryInitializationStatus>(),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(claimSucceeded);
        repository
            .Setup(repo => repo.SaveAsync(
                onboarding,
                It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        return repository;
    }
}
