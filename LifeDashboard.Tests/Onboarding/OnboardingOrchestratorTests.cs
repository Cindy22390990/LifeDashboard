using LifeDashboard.Application.CategoryInitialization;
using LifeDashboard.Application.Onboarding;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using Moq;

namespace LifeDashboard.Tests.Onboarding;

public sealed class OnboardingOrchestratorTests
{
    [Fact]
    public async Task InitializeAsync_pending_calls_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var status = await orchestrator.InitializeAsync(userId, CancellationToken.None);

        Assert.Equal(nameof(CategoryInitializationStatus.Pending), status.Status);
        coordinator.Verify(
            service => service.TryInitializeAsync(
                userId,
                CategoryInitializationStatus.Pending,
                CancellationToken.None),
            Times.Once);
    }

    [Fact]
    public async Task InitializeAsync_non_pending_does_not_call_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.MarkNotRequired();
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var status = await orchestrator.InitializeAsync(userId, CancellationToken.None);

        Assert.Equal(nameof(CategoryInitializationStatus.NotRequired), status.Status);
        coordinator.Verify(
            service => service.TryInitializeAsync(
                It.IsAny<Guid>(),
                It.IsAny<CategoryInitializationStatus>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task InitializeAsync_in_progress_does_not_call_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.StartCategoryInitialization(1);
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var status = await orchestrator.InitializeAsync(userId, CancellationToken.None);

        Assert.Equal(nameof(CategoryInitializationStatus.InProgress), status.Status);
        coordinator.Verify(
            service => service.TryInitializeAsync(
                It.IsAny<Guid>(),
                It.IsAny<CategoryInitializationStatus>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task RetryAsync_retryable_failure_calls_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.StartCategoryInitialization(1);
        onboarding.MarkCategoryInitializationFailed();
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var status = await orchestrator.RetryAsync(userId, CancellationToken.None);

        Assert.Equal(nameof(CategoryInitializationStatus.RetryableFailure), status.Status);
        coordinator.Verify(
            service => service.TryInitializeAsync(
                userId,
                CategoryInitializationStatus.RetryableFailure,
                CancellationToken.None),
            Times.Once);
    }

    [Fact]
    public async Task RetryAsync_in_progress_does_not_call_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        onboarding.StartCategoryInitialization(1);
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var status = await orchestrator.RetryAsync(userId, CancellationToken.None);

        Assert.Equal(nameof(CategoryInitializationStatus.InProgress), status.Status);
        coordinator.Verify(
            service => service.TryInitializeAsync(
                It.IsAny<Guid>(),
                It.IsAny<CategoryInitializationStatus>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task InitializeAsync_missing_record_throws()
    {
        var userId = Guid.NewGuid();
        var repository = new Mock<IUserOnboardingRepository>();
        repository
            .Setup(repo => repo.GetByUserIdAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((UserOnboarding?)null);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => orchestrator.InitializeAsync(userId, CancellationToken.None));

        Assert.Contains("找不到 UserOnboarding", exception.Message);
        coordinator.Verify(
            service => service.TryInitializeAsync(
                It.IsAny<Guid>(),
                It.IsAny<CategoryInitializationStatus>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task GetStatusAsync_pending_is_not_initialized_or_retryable()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var status = await orchestrator.GetStatusAsync(userId, CancellationToken.None);

        Assert.Equal(nameof(CategoryInitializationStatus.Pending), status.Status);
        Assert.False(status.Initialized);
        Assert.False(status.CanRetry);
        Assert.Null(status.CatalogVersion);
    }

    [Fact]
    public async Task InitializeAsync_coordinator_exception_is_rethrown()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId);
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var expectedException = new InvalidOperationException("initialization failed");
        coordinator
            .Setup(service => service.TryInitializeAsync(
                userId,
                CategoryInitializationStatus.Pending,
                It.IsAny<CancellationToken>()))
            .ThrowsAsync(expectedException);
        var orchestrator = new OnboardingOrchestrator(repository.Object, coordinator.Object);

        var thrown = await Assert.ThrowsAsync<InvalidOperationException>(
            () => orchestrator.InitializeAsync(userId, CancellationToken.None));

        Assert.Same(expectedException, thrown);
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

        return repository;
    }
}
