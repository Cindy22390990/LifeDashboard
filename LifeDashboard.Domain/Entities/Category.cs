using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Domain.Entities;

public class Category
{
    private Category()
    {
    }

    public Category(
        Guid userId,
        string name,
        string icon,
        BucketType bucketType,
        bool supportsExpense,
        bool supportsIncome)
    {
        Id = Guid.NewGuid();
        UserId = userId;
        UpdateDetails(name, icon, bucketType, supportsExpense, supportsIncome);
        CreatedAt = DateTime.UtcNow;
    }

    public static Category CreateFromTemplate(
        Guid userId,
        string name,
        string icon,
        BucketType bucketType,
        bool supportsExpense,
        bool supportsIncome,
        string sourceTemplateKey)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(sourceTemplateKey);

        var category = new Category(
            userId,
            name,
            icon,
            bucketType,
            supportsExpense,
            supportsIncome);
        category.SourceTemplateKey = sourceTemplateKey;
        return category;
    }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Icon { get; private set; } = string.Empty;
    public BucketType BucketType { get; private set; }
    public bool SupportsExpense { get; private set; }
    public bool SupportsIncome { get; private set; }
    public string? SourceTemplateKey { get; private set; }

    // 每個預算週期的建議額度；null 代表不設個別上限。
    public decimal? BudgetLimit { get; private set; }

    // 只有歸屬為生活或娛樂的支出分類可以設定額度。
    public bool SupportsBudgetLimit =>
        SupportsExpense && BucketType is BucketType.Living or BucketType.Entertainment;
    public DateTime CreatedAt { get; private set; }

    public void SetBudgetLimit(decimal? limit)
    {
        if (limit.HasValue)
        {
            if (!SupportsBudgetLimit)
            {
                throw new ArgumentException("只有歸屬為生活或娛樂的支出分類可以設定額度。");
            }

            if (limit <= 0
                || limit > 9999999999999999.99m
                || decimal.Round(limit.Value, 2) != limit)
            {
                throw new ArgumentException("分類額度必須大於 0，且最多 2 位小數。");
            }
        }

        BudgetLimit = limit;
    }

    public void UpdateDetails(
        string name,
        string icon,
        BucketType bucketType,
        bool supportsExpense,
        bool supportsIncome)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);
        ArgumentException.ThrowIfNullOrWhiteSpace(icon);

        if (!supportsExpense && !supportsIncome)
        {
            throw new ArgumentException(
                "分類至少須支援支出或收入其中一種類型。",
                nameof(supportsExpense));
        }

        if (name.Length > 50)
        {
            throw new ArgumentException("分類名稱不可超過 50 個字元。", nameof(name));
        }

        if (icon.Length > 10)
        {
            throw new ArgumentException("分類圖示不可超過 10 個字元。", nameof(icon));
        }

        if (!Enum.IsDefined(bucketType))
        {
            throw new ArgumentOutOfRangeException(nameof(bucketType));
        }

        Name = name;
        Icon = icon;
        BucketType = bucketType;
        SupportsExpense = supportsExpense;
        SupportsIncome = supportsIncome;

        if (!SupportsBudgetLimit)
        {
            BudgetLimit = null;
        }
    }
}
