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
    public async Task EnsureInitializedAsync_not_required_skips_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        onboarding.MarkNotRequired();
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(
            repository.Object,
            coordinator.Object);

        await orchestrator.EnsureInitializedAsync(userId);

        coordinator.Verify(
            service => service.InitializeAsync(It.IsAny<Guid>()),
            Times.Never);
    }

    [Fact]
    public async Task EnsureInitializedAsync_completed_skips_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        onboarding.CompleteCategoryInitialization();
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(
            repository.Object,
            coordinator.Object);

        await orchestrator.EnsureInitializedAsync(userId);

        coordinator.Verify(
            service => service.InitializeAsync(It.IsAny<Guid>()),
            Times.Never);
    }

    [Fact]
    public async Task EnsureInitializedAsync_in_progress_calls_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(
            repository.Object,
            coordinator.Object);

        await orchestrator.EnsureInitializedAsync(userId);

        coordinator.Verify(
            service => service.InitializeAsync(userId),
            Times.Once);
    }

    [Fact]
    public async Task EnsureInitializedAsync_retryable_failure_calls_coordinator()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        onboarding.MarkCategoryInitializationFailed();
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(
            repository.Object,
            coordinator.Object);

        await orchestrator.EnsureInitializedAsync(userId);

        coordinator.Verify(
            service => service.InitializeAsync(userId),
            Times.Once);
    }

    [Fact]
    public async Task EnsureInitializedAsync_missing_record_throws()
    {
        var userId = Guid.NewGuid();
        var repository = new Mock<IUserOnboardingRepository>();
        repository
            .Setup(repo => repo.GetByUserIdAsync(
                userId,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((UserOnboarding?)null);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var orchestrator = new OnboardingOrchestrator(
            repository.Object,
            coordinator.Object);

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => orchestrator.EnsureInitializedAsync(userId));

        Assert.Contains("找不到 UserOnboarding", exception.Message);
        coordinator.Verify(
            service => service.InitializeAsync(It.IsAny<Guid>()),
            Times.Never);
    }

    [Fact]
    public async Task EnsureInitializedAsync_coordinator_throw_is_rethrown()
    {
        var userId = Guid.NewGuid();
        var onboarding = new UserOnboarding(userId, 1);
        var repository = CreateRepository(onboarding);
        var coordinator = new Mock<ICategoryInitializationCoordinator>();
        var expectedException = new InvalidOperationException("initialization failed");
        coordinator
            .Setup(service => service.InitializeAsync(userId))
            .ThrowsAsync(expectedException);
        var orchestrator = new OnboardingOrchestrator(
            repository.Object,
            coordinator.Object);

        var thrown = await Assert.ThrowsAsync<InvalidOperationException>(
            () => orchestrator.EnsureInitializedAsync(userId));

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
