using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Infrastructure.Repositories;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using BudgetPlanEntity = LifeDashboard.Domain.Entities.BudgetPlan;

namespace LifeDashboard.Tests.BudgetPlan;

public sealed class BudgetPlanRepositoryTests
{
    [Fact]
    public async Task GetAllByUserAsync_returns_only_users_plans_and_remove_deletes_loaded_plan()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var user = new User("budget-plan-owner", "hash");
        var otherUser = new User("other-budget-plan-owner", "hash");
        var firstPlan = CreatePlan(user.Id, new DateOnly(2026, 12, 1));
        var secondPlan = CreatePlan(user.Id, new DateOnly(2027, 1, 1));
        var otherPlan = CreatePlan(otherUser.Id, new DateOnly(2026, 12, 1));
        context.Users.AddRange(user, otherUser);
        context.BudgetPlans.AddRange(firstPlan, secondPlan, otherPlan);
        await context.SaveChangesAsync();

        var repository = new BudgetPlanRepository(context);
        var plans = await repository.GetAllByUserAsync(user.Id, CancellationToken.None);

        Assert.Equal(new[] { firstPlan.Id, secondPlan.Id }, plans.Select(plan => plan.Id));

        var loadedPlan = await repository.GetByIdAsync(
            firstPlan.Id,
            user.Id,
            CancellationToken.None);
        Assert.NotNull(loadedPlan);
        repository.Remove(loadedPlan);
        await context.SaveChangesAsync();

        Assert.Null(await repository.GetByIdAsync(
            firstPlan.Id,
            user.Id,
            CancellationToken.None));
    }

    [Fact]
    public async Task ExistsOverlapAsync_checks_active_inclusive_overlap_owner_and_exclusion()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var owner = new User("budget-plan-overlap-owner", "hash");
        var otherUser = new User("budget-plan-overlap-other", "hash");
        var activePlan = CreatePlan(owner.Id, new DateOnly(2026, 12, 1));
        activePlan.Activate();
        var draftPlan = CreatePlan(owner.Id, new DateOnly(2027, 1, 1));
        var otherUserPlan = CreatePlan(otherUser.Id, new DateOnly(2027, 2, 1));
        otherUserPlan.Activate();
        context.Users.AddRange(owner, otherUser);
        context.BudgetPlans.AddRange(activePlan, draftPlan, otherUserPlan);
        await context.SaveChangesAsync();

        var repository = new BudgetPlanRepository(context);
        Assert.True(await repository.ExistsOverlapAsync(
            owner.Id,
            new DateOnly(2026, 12, 31),
            new DateOnly(2027, 1, 15),
            null,
            CancellationToken.None));
        Assert.False(await repository.ExistsOverlapAsync(
            owner.Id,
            new DateOnly(2026, 12, 31),
            new DateOnly(2027, 1, 15),
            activePlan.Id,
            CancellationToken.None));
        Assert.False(await repository.ExistsOverlapAsync(
            owner.Id,
            new DateOnly(2027, 2, 1),
            new DateOnly(2027, 2, 28),
            null,
            CancellationToken.None));
        Assert.True(await repository.ExistsOverlapAsync(
            otherUser.Id,
            new DateOnly(2027, 2, 1),
            new DateOnly(2027, 2, 28),
            null,
            CancellationToken.None));
    }

    [Fact]
    public async Task GetActiveAsync_returns_all_owner_plans_containing_the_date()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var owner = new User("budget-plan-current-owner", "hash");
        var otherUser = new User("budget-plan-current-other", "hash");
        var firstActive = CreatePlan(owner.Id, new DateOnly(2026, 12, 1));
        firstActive.Activate();
        var overlappingActive = CreatePlan(owner.Id, new DateOnly(2026, 12, 15));
        overlappingActive.Activate();
        var draft = CreatePlan(owner.Id, new DateOnly(2026, 12, 1));
        var otherUserActive = CreatePlan(otherUser.Id, new DateOnly(2026, 12, 1));
        otherUserActive.Activate();
        context.Users.AddRange(owner, otherUser);
        context.BudgetPlans.AddRange(firstActive, overlappingActive, draft, otherUserActive);
        await context.SaveChangesAsync();

        var repository = new BudgetPlanRepository(context);
        var plans = await repository.GetActiveAsync(
            owner.Id,
            new DateOnly(2026, 12, 20),
            CancellationToken.None);

        Assert.Equal(
            new[] { firstActive.Id, overlappingActive.Id },
            plans.Select(plan => plan.Id));
    }

    [Fact]
    public async Task FindByPeriodAsync_returns_all_overlapping_statuses_for_owner()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var owner = new User("budget-plan-period-owner", "hash");
        var otherUser = new User("budget-plan-period-other", "hash");
        var completed = CreatePlan(owner.Id, today.AddDays(-5), today.AddDays(-3));
        completed.Activate();
        completed.Close();
        var active = CreatePlan(owner.Id, today.AddDays(-1), today.AddDays(2));
        active.Activate();
        var cancelled = CreatePlan(owner.Id, today.AddDays(2), today.AddDays(4));
        cancelled.Archive();
        var draft = CreatePlan(owner.Id, today.AddDays(5), today.AddDays(8));
        var otherUserPlan = CreatePlan(otherUser.Id, today.AddDays(-1), today.AddDays(4));
        context.Users.AddRange(owner, otherUser);
        context.BudgetPlans.AddRange(completed, active, cancelled, draft, otherUserPlan);
        await context.SaveChangesAsync();

        var repository = new BudgetPlanRepository(context);
        var plans = await repository.FindByPeriodAsync(
            owner.Id,
            today.AddDays(-3),
            today.AddDays(5),
            CancellationToken.None);

        Assert.Equal(
            new[] { completed.Id, active.Id, cancelled.Id, draft.Id },
            plans.Select(plan => plan.Id));
        Assert.Equal(
            new[]
            {
                BudgetPlanStatus.Completed,
                BudgetPlanStatus.Active,
                BudgetPlanStatus.Cancelled,
                BudgetPlanStatus.Draft
            },
            plans.Select(plan => plan.Status));
    }

    private static BudgetPlanEntity CreatePlan(Guid userId, DateOnly startDate)
    {
        return new BudgetPlanEntity(
            userId,
            startDate,
            startDate.AddDays(30),
            100m);
    }

    private static BudgetPlanEntity CreatePlan(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate)
    {
        return new BudgetPlanEntity(userId, startDate, endDate, 100m);
    }
}
