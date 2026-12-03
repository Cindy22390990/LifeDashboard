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
    public DateTime CreatedAt { get; private set; }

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
    }
}
