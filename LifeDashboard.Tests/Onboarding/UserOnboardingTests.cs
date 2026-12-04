using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Tests.Onboarding;

public sealed class UserOnboardingTests
{
    [Fact]
    public void Constructor_starts_pending_without_initialization_timestamps()
    {
        var onboarding = new UserOnboarding(Guid.NewGuid());

        Assert.Equal(
            CategoryInitializationStatus.Pending,
            onboarding.CategoryInitializationStatus);
        Assert.Null(onboarding.CategoryCatalogVersion);
        Assert.Null(onboarding.StartedAtUtc);
        Assert.Null(onboarding.CompletedAtUtc);
        Assert.Null(onboarding.LastAttemptAtUtc);
        Assert.NotEqual(default, onboarding.UpdatedAtUtc);
    }

    [Fact]
    public void StartCategoryInitialization_from_pending_sets_attempt_metadata()
    {
        var onboarding = new UserOnboarding(Guid.NewGuid());

        onboarding.StartCategoryInitialization(1);

        Assert.Equal(
            CategoryInitializationStatus.InProgress,
            onboarding.CategoryInitializationStatus);
        Assert.Equal(1, onboarding.CategoryCatalogVersion);
        Assert.NotNull(onboarding.StartedAtUtc);
        Assert.Equal(onboarding.StartedAtUtc, onboarding.LastAttemptAtUtc);
        Assert.Equal(onboarding.LastAttemptAtUtc, onboarding.UpdatedAtUtc);
    }

    [Fact]
    public void RetryableFailure_can_start_again_without_changing_original_start_time()
    {
        var onboarding = new UserOnboarding(Guid.NewGuid());
        onboarding.StartCategoryInitialization(1);
        var originalStartedAtUtc = onboarding.StartedAtUtc;
        onboarding.MarkCategoryInitializationFailed();

        onboarding.StartCategoryInitialization(1);

        Assert.Equal(
            CategoryInitializationStatus.InProgress,
            onboarding.CategoryInitializationStatus);
        Assert.Equal(originalStartedAtUtc, onboarding.StartedAtUtc);
        Assert.Null(onboarding.CompletedAtUtc);
        Assert.NotNull(onboarding.LastAttemptAtUtc);
    }

    [Fact]
    public void CompleteCategoryInitialization_from_in_progress_sets_completion_metadata()
    {
        var onboarding = new UserOnboarding(Guid.NewGuid());
        onboarding.StartCategoryInitialization(1);

        onboarding.CompleteCategoryInitialization();

        Assert.Equal(
            CategoryInitializationStatus.Completed,
            onboarding.CategoryInitializationStatus);
        Assert.NotNull(onboarding.CompletedAtUtc);
        Assert.Equal(onboarding.CompletedAtUtc, onboarding.LastAttemptAtUtc);
        Assert.Equal(onboarding.LastAttemptAtUtc, onboarding.UpdatedAtUtc);
    }

    [Fact]
    public void MarkCategoryInitializationFailed_from_in_progress_sets_retryable_failure()
    {
        var onboarding = new UserOnboarding(Guid.NewGuid());
        onboarding.StartCategoryInitialization(1);

        onboarding.MarkCategoryInitializationFailed();

        Assert.Equal(
            CategoryInitializationStatus.RetryableFailure,
            onboarding.CategoryInitializationStatus);
        Assert.Null(onboarding.CompletedAtUtc);
        Assert.NotNull(onboarding.LastAttemptAtUtc);
    }

    [Fact]
    public void Invalid_transitions_are_rejected()
    {
        var pending = new UserOnboarding(Guid.NewGuid());

        Assert.Throws<ArgumentOutOfRangeException>(
            () => pending.StartCategoryInitialization(0));
        Assert.Throws<InvalidOperationException>(
            pending.MarkCategoryInitializationFailed);
        Assert.Throws<InvalidOperationException>(
            pending.CompleteCategoryInitialization);

        pending.StartCategoryInitialization(1);
        Assert.Throws<InvalidOperationException>(
            () => pending.StartCategoryInitialization(1));

        pending.CompleteCategoryInitialization();
        Assert.Throws<InvalidOperationException>(
            () => pending.StartCategoryInitialization(1));
    }

    [Fact]
    public void MarkNotRequired_clears_initialization_metadata()
    {
        var onboarding = new UserOnboarding(Guid.NewGuid());
        onboarding.StartCategoryInitialization(1);
        onboarding.CompleteCategoryInitialization();

        onboarding.MarkNotRequired();

        Assert.Equal(
            CategoryInitializationStatus.NotRequired,
            onboarding.CategoryInitializationStatus);
        Assert.Null(onboarding.CategoryCatalogVersion);
        Assert.Null(onboarding.StartedAtUtc);
        Assert.Null(onboarding.CompletedAtUtc);
        Assert.Null(onboarding.LastAttemptAtUtc);
    }

    [Fact]
    public void Constructor_rejects_empty_user_id()
    {
        Assert.Throws<ArgumentException>(() => new UserOnboarding(Guid.Empty));
    }
}
