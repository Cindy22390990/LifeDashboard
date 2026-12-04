using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Infrastructure.Repositories;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace LifeDashboard.Tests.Onboarding;

public sealed class UserOnboardingRepositoryTests
{
    [Fact]
    public async Task TryStartCategoryInitialization_only_one_stale_pending_claim_succeeds()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var user = new User("onboarding-user", "hash");
        var onboarding = new UserOnboarding(user.Id);
        context.Users.Add(user);
        context.UserOnboardings.Add(onboarding);
        await context.SaveChangesAsync();

        var repository = new UserOnboardingRepository(context);
        var firstClaim = await repository.GetByUserIdAsync(user.Id, CancellationToken.None);
        var secondClaim = await repository.GetByUserIdAsync(user.Id, CancellationToken.None);
        Assert.NotNull(firstClaim);
        Assert.NotNull(secondClaim);
        firstClaim.StartCategoryInitialization(1);
        secondClaim.StartCategoryInitialization(1);

        var firstSucceeded = await repository.TryStartCategoryInitializationAsync(
            firstClaim,
            CategoryInitializationStatus.Pending,
            CancellationToken.None);
        var secondSucceeded = await repository.TryStartCategoryInitializationAsync(
            secondClaim,
            CategoryInitializationStatus.Pending,
            CancellationToken.None);
        var persisted = await repository.GetByUserIdAsync(user.Id, CancellationToken.None);

        Assert.True(firstSucceeded);
        Assert.False(secondSucceeded);
        Assert.NotNull(persisted);
        Assert.Equal(
            CategoryInitializationStatus.InProgress,
            persisted.CategoryInitializationStatus);
        Assert.Equal(1, persisted.CategoryCatalogVersion);
    }

    [Fact]
    public async Task TryStartCategoryInitialization_claims_retryable_failure()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var user = new User("retry-user", "hash");
        var onboarding = new UserOnboarding(user.Id);
        onboarding.StartCategoryInitialization(1);
        onboarding.MarkCategoryInitializationFailed();
        context.Users.Add(user);
        context.UserOnboardings.Add(onboarding);
        await context.SaveChangesAsync();

        var repository = new UserOnboardingRepository(context);
        var retry = await repository.GetByUserIdAsync(user.Id, CancellationToken.None);
        Assert.NotNull(retry);
        retry.StartCategoryInitialization(1);

        var claimed = await repository.TryStartCategoryInitializationAsync(
            retry,
            CategoryInitializationStatus.RetryableFailure,
            CancellationToken.None);
        var persisted = await repository.GetByUserIdAsync(user.Id, CancellationToken.None);

        Assert.True(claimed);
        Assert.NotNull(persisted);
        Assert.Equal(
            CategoryInitializationStatus.InProgress,
            persisted.CategoryInitializationStatus);
    }
}
