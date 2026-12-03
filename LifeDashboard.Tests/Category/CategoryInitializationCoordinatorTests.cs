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
    public async Task InitializeAsync_pending_copies_then_completes()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        var repository = CreateRepository(onboarding);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        copyService
            .Setup(service => service.CopyDefaultCategoriesAsync(userId))
            .ReturnsAsync(Array.Empty<Category>());
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        await coordinator.InitializeAsync(userId);

        Assert.Equal(
            CategoryInitializationStatus.Completed,
            onboarding.CategoryInitializationStatus);
        Assert.Equal(1, onboarding.CategoryCatalogVersion);
        Assert.NotNull(onboarding.CompletedAtUtc);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(userId),
            Times.Once);
        repository.Verify(
            repo => repo.SaveAsync(onboarding, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task InitializeAsync_completed_does_not_copy()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        onboarding.CompleteCategoryInitialization();
        var repository = CreateRepository(onboarding);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        await coordinator.InitializeAsync(userId);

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
        var onboarding = new UserOnboarding(userId, 1);
        onboarding.MarkNotRequired();
        var repository = CreateRepository(onboarding);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        await coordinator.InitializeAsync(userId);

        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(It.IsAny<Guid>()),
            Times.Never);
        repository.Verify(
            repo => repo.SaveAsync(It.IsAny<UserOnboarding>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task InitializeAsync_failed_retries_then_completes()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        onboarding.MarkCategoryInitializationFailed();
        var repository = CreateRepository(onboarding);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        copyService
            .Setup(service => service.CopyDefaultCategoriesAsync(userId))
            .ReturnsAsync(Array.Empty<Category>());
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        await coordinator.InitializeAsync(userId);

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
        var onboarding = new UserOnboarding(userId, 1);
        var repository = CreateRepository(onboarding);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var expectedException = new InvalidOperationException("copy failed");
        copyService
            .Setup(service => service.CopyDefaultCategoriesAsync(userId))
            .ThrowsAsync(expectedException);
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var thrown = await Assert.ThrowsAsync<InvalidOperationException>(
            () => coordinator.InitializeAsync(userId));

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
            .Setup(repo => repo.GetByUserIdAsync(
                userId,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((UserOnboarding?)null);
        var copyService = new Mock<ICategoryTemplateCopyService>();
        var coordinator = new CategoryInitializationCoordinator(
            repository.Object,
            copyService.Object);

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => coordinator.InitializeAsync(userId));

        Assert.Contains("找不到 UserOnboarding", exception.Message);
        copyService.Verify(
            service => service.CopyDefaultCategoriesAsync(It.IsAny<Guid>()),
            Times.Never);
    }

    private static Mock<IUserOnboardingRepository> CreateRepository(
        UserOnboarding onboarding)
    {
        var repository = new Mock<IUserOnboardingRepository>();
        repository
            .Setup(repo => repo.GetByUserIdAsync(
                onboarding.UserId,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(onboarding);
        repository
            .Setup(repo => repo.SaveAsync(
                onboarding,
                It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);

        return repository;
    }
}
