using LifeDashboard.Domain.Enums;
using BudgetPlanEntity = LifeDashboard.Domain.Entities.BudgetPlan;

namespace LifeDashboard.Tests.BudgetPlan;

public class BudgetPlanTransitionTests
{
    [Fact]
    public void Activate_transitions_draft_to_active()
    {
        var plan = CreatePlan(UtcToday.AddDays(1), UtcToday.AddDays(10));

        plan.Activate();

        Assert.Equal(BudgetPlanStatus.Active, plan.Status);
    }

    [Fact]
    public void Activate_rejects_non_draft_plan()
    {
        var plan = CreatePlan(UtcToday.AddDays(1), UtcToday.AddDays(10));
        plan.Activate();
        var updatedAt = plan.UpdatedAt;

        Assert.Throws<InvalidOperationException>(plan.Activate);

        Assert.Equal(BudgetPlanStatus.Active, plan.Status);
        Assert.Equal(updatedAt, plan.UpdatedAt);
    }

    [Fact]
    public void Archive_transitions_draft_to_cancelled()
    {
        var plan = CreatePlan(UtcToday, UtcToday.AddDays(10));

        plan.Archive();

        Assert.Equal(BudgetPlanStatus.Cancelled, plan.Status);
    }

    [Fact]
    public void Archive_transitions_active_plan_only_before_start_date()
    {
        var plan = CreatePlan(UtcToday.AddDays(1), UtcToday.AddDays(10));
        plan.Activate();

        plan.Archive();

        Assert.Equal(BudgetPlanStatus.Cancelled, plan.Status);
    }

    [Fact]
    public void Archive_rejects_active_plan_that_has_started()
    {
        var plan = CreatePlan(UtcToday, UtcToday.AddDays(10));
        plan.Activate();
        var updatedAt = plan.UpdatedAt;

        Assert.Throws<InvalidOperationException>(plan.Archive);

        Assert.Equal(BudgetPlanStatus.Active, plan.Status);
        Assert.Equal(updatedAt, plan.UpdatedAt);
    }

    [Fact]
    public void Close_transitions_active_plan_after_end_date()
    {
        var plan = CreatePlan(UtcToday.AddDays(-10), UtcToday.AddDays(-1));
        plan.Activate();

        plan.Close();

        Assert.Equal(BudgetPlanStatus.Completed, plan.Status);
    }

    [Fact]
    public void Close_rejects_active_plan_while_period_has_not_ended()
    {
        var plan = CreatePlan(UtcToday.AddDays(-1), UtcToday);
        plan.Activate();
        var updatedAt = plan.UpdatedAt;

        Assert.Throws<InvalidOperationException>(plan.Close);

        Assert.Equal(BudgetPlanStatus.Active, plan.Status);
        Assert.Equal(updatedAt, plan.UpdatedAt);
    }

    [Fact]
    public void ReopenDraft_transitions_completed_plan_to_draft()
    {
        var plan = CreatePlan(UtcToday.AddDays(-10), UtcToday.AddDays(-1));
        plan.Activate();
        plan.Close();

        plan.ReopenDraft();

        Assert.Equal(BudgetPlanStatus.Draft, plan.Status);
    }

    [Fact]
    public void Cancelled_plan_is_terminal()
    {
        var plan = CreatePlan(UtcToday, UtcToday.AddDays(1));
        plan.Archive();
        var updatedAt = plan.UpdatedAt;

        Assert.Throws<InvalidOperationException>(plan.Activate);
        Assert.Throws<InvalidOperationException>(plan.Archive);
        Assert.Throws<InvalidOperationException>(plan.Close);
        Assert.Throws<InvalidOperationException>(plan.ReopenDraft);

        Assert.Equal(BudgetPlanStatus.Cancelled, plan.Status);
        Assert.Equal(updatedAt, plan.UpdatedAt);
    }

    private static DateOnly UtcToday => DateOnly.FromDateTime(DateTime.UtcNow);

    private static BudgetPlanEntity CreatePlan(DateOnly startDate, DateOnly endDate)
    {
        return new BudgetPlanEntity(
            Guid.NewGuid(),
            startDate,
            endDate,
            100m);
    }
}
