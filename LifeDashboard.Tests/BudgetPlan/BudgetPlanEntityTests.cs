using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using BudgetPlanEntity = LifeDashboard.Domain.Entities.BudgetPlan;

namespace LifeDashboard.Tests.BudgetPlan;

public class BudgetPlanEntityTests
{
    [Fact]
    public void Constructor_accepts_zero_budget_and_initializes_draft()
    {
        var userId = Guid.NewGuid();
        var startDate = new DateOnly(2026, 12, 1);
        var endDate = new DateOnly(2026, 12, 31);

        var plan = new BudgetPlanEntity(userId, startDate, endDate, 0m);

        Assert.NotEqual(Guid.Empty, plan.Id);
        Assert.Equal(userId, plan.UserId);
        Assert.Equal(startDate, plan.StartDate);
        Assert.Equal(endDate, plan.EndDate);
        Assert.Equal(0m, plan.BudgetLimit);
        Assert.Equal(BudgetPlanStatus.Draft, plan.Status);
        Assert.NotEqual(default, plan.CreatedAt);
        Assert.Equal(plan.CreatedAt, plan.UpdatedAt);
    }

    [Fact]
    public void Constructor_rejects_empty_user_id()
    {
        Assert.Throws<ArgumentException>(() =>
            new BudgetPlanEntity(
                Guid.Empty,
                new DateOnly(2026, 12, 1),
                new DateOnly(2026, 12, 31),
                100m));
    }

    [Theory]
    [InlineData(2026, 12, 31, 2026, 12, 1)]
    [InlineData(1, 1, 1, 2026, 12, 1)]
    public void Constructor_rejects_invalid_period(
        int startYear,
        int startMonth,
        int startDay,
        int endYear,
        int endMonth,
        int endDay)
    {
        Assert.Throws<ArgumentException>(() =>
            new BudgetPlanEntity(
                Guid.NewGuid(),
                new DateOnly(startYear, startMonth, startDay),
                new DateOnly(endYear, endMonth, endDay),
                100m));
    }

    [Fact]
    public void Constructor_rejects_negative_budget()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new BudgetPlanEntity(
                Guid.NewGuid(),
                new DateOnly(2026, 12, 1),
                new DateOnly(2026, 12, 31),
                -0.01m));
    }

    [Fact]
    public void Constructor_rejects_budget_with_more_than_two_decimal_places()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new BudgetPlanEntity(
                Guid.NewGuid(),
                new DateOnly(2026, 12, 1),
                new DateOnly(2026, 12, 31),
                100.001m));
    }

    [Fact]
    public void Constructor_rejects_budget_above_decimal_18_2_range()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new BudgetPlanEntity(
                Guid.NewGuid(),
                new DateOnly(2026, 12, 1),
                new DateOnly(2026, 12, 31),
                10000000000000000m));
    }

    [Fact]
    public void UpdateDetails_changes_plan_details_without_changing_status_or_created_at()
    {
        var plan = new BudgetPlanEntity(
            Guid.NewGuid(),
            new DateOnly(2026, 12, 1),
            new DateOnly(2026, 12, 31),
            100m);
        var createdAt = plan.CreatedAt;

        plan.UpdateDetails(
            new DateOnly(2027, 1, 1),
            new DateOnly(2027, 1, 31),
            200m);

        Assert.Equal(new DateOnly(2027, 1, 1), plan.StartDate);
        Assert.Equal(new DateOnly(2027, 1, 31), plan.EndDate);
        Assert.Equal(200m, plan.BudgetLimit);
        Assert.Equal(BudgetPlanStatus.Draft, plan.Status);
        Assert.Equal(createdAt, plan.CreatedAt);
        Assert.True(plan.UpdatedAt >= createdAt);
    }

    [Fact]
    public void UpdateDetails_rejects_invalid_values_without_mutating_plan()
    {
        var plan = new BudgetPlanEntity(
            Guid.NewGuid(),
            new DateOnly(2026, 12, 1),
            new DateOnly(2026, 12, 31),
            100m);

        Assert.Throws<ArgumentException>(() => plan.UpdateDetails(
            new DateOnly(2027, 1, 31),
            new DateOnly(2027, 1, 1),
            200m));

        Assert.Equal(new DateOnly(2026, 12, 1), plan.StartDate);
        Assert.Equal(new DateOnly(2026, 12, 31), plan.EndDate);
        Assert.Equal(100m, plan.BudgetLimit);
    }
}
