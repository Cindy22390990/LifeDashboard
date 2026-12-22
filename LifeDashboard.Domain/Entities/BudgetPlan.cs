using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Domain.Entities;

public class BudgetPlan
{
    private BudgetPlan()
    {
    }

    public BudgetPlan(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate,
        decimal budgetLimit)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("使用者識別碼不可為空。", nameof(userId));
        }

        ValidateDetails(startDate, endDate, budgetLimit);

        Id = Guid.NewGuid();
        UserId = userId;
        StartDate = startDate;
        EndDate = endDate;
        BudgetLimit = budgetLimit;
        Status = BudgetPlanStatus.Draft;
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = CreatedAt;
    }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public DateOnly StartDate { get; private set; }
    public DateOnly EndDate { get; private set; }
    public decimal BudgetLimit { get; private set; }
    public BudgetPlanStatus Status { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public void UpdateDetails(
        DateOnly startDate,
        DateOnly endDate,
        decimal budgetLimit)
    {
        ValidateDetails(startDate, endDate, budgetLimit);

        StartDate = startDate;
        EndDate = endDate;
        BudgetLimit = budgetLimit;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Activate()
    {
        if (Status != BudgetPlanStatus.Draft)
        {
            throw new InvalidOperationException("只有草稿預算計畫可以啟用。");
        }

        Status = BudgetPlanStatus.Active;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Archive()
    {
        var utcToday = DateOnly.FromDateTime(DateTime.UtcNow);
        if (Status == BudgetPlanStatus.Draft ||
            (Status == BudgetPlanStatus.Active && StartDate > utcToday))
        {
            Status = BudgetPlanStatus.Cancelled;
            UpdatedAt = DateTime.UtcNow;
            return;
        }

        throw new InvalidOperationException(
            "只有草稿或尚未開始的啟用中預算計畫可以封存。");
    }

    public void Close()
    {
        if (Status != BudgetPlanStatus.Active)
        {
            throw new InvalidOperationException("只有啟用中的預算計畫可以結案。");
        }

        if (DateOnly.FromDateTime(DateTime.UtcNow) <= EndDate)
        {
            throw new InvalidOperationException("預算期間結束後才可以結案。");
        }

        Status = BudgetPlanStatus.Completed;
        UpdatedAt = DateTime.UtcNow;
    }

    public void ReopenDraft()
    {
        if (Status != BudgetPlanStatus.Completed)
        {
            throw new InvalidOperationException("只有已完成的預算計畫可以重新開啟為草稿。");
        }

        Status = BudgetPlanStatus.Draft;
        UpdatedAt = DateTime.UtcNow;
    }

    private static void ValidateDetails(
        DateOnly startDate,
        DateOnly endDate,
        decimal budgetLimit)
    {
        if (startDate == default)
        {
            throw new ArgumentException("開始日期不可為預設值。", nameof(startDate));
        }

        if (endDate == default)
        {
            throw new ArgumentException("結束日期不可為預設值。", nameof(endDate));
        }

        if (startDate > endDate)
        {
            throw new ArgumentException("結束日期不可早於開始日期。", nameof(endDate));
        }

        if (budgetLimit < 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(budgetLimit),
                "預算上限不可小於 0。");
        }

        if (budgetLimit > 9999999999999999.99m)
        {
            throw new ArgumentOutOfRangeException(
                nameof(budgetLimit),
                "預算上限超出 decimal(18,2) 可儲存範圍。");
        }

        if (decimal.Round(budgetLimit, 2) != budgetLimit)
        {
            throw new ArgumentOutOfRangeException(
                nameof(budgetLimit),
                "預算上限最多允許 2 位小數。");
        }
    }
}
