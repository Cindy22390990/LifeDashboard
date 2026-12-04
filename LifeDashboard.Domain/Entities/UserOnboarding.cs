using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Domain.Entities;

public sealed class UserOnboarding
{
    private UserOnboarding()
    {
    }

    public UserOnboarding(Guid userId)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId 不可為空值。", nameof(userId));
        }

        Id = Guid.NewGuid();
        UserId = userId;
        CategoryInitializationStatus = CategoryInitializationStatus.Pending;
        UpdatedAtUtc = DateTime.UtcNow;
    }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public CategoryInitializationStatus CategoryInitializationStatus { get; private set; }
    public int? CategoryCatalogVersion { get; private set; }
    public DateTime? StartedAtUtc { get; private set; }
    public DateTime? CompletedAtUtc { get; private set; }
    public DateTime? LastAttemptAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }

    public void StartCategoryInitialization(int catalogVersion)
    {
        if (CategoryInitializationStatus is not
            (CategoryInitializationStatus.Pending or
             CategoryInitializationStatus.RetryableFailure))
        {
            throw new InvalidOperationException(
                $"無法從目前狀態開始 Category Initialization：{CategoryInitializationStatus}。");
        }

        ValidateCatalogVersion(catalogVersion);

        var now = DateTime.UtcNow;
        CategoryInitializationStatus = CategoryInitializationStatus.InProgress;
        CategoryCatalogVersion = catalogVersion;
        StartedAtUtc ??= now;
        CompletedAtUtc = null;
        LastAttemptAtUtc = now;
        UpdatedAtUtc = now;
    }

    public void MarkCategoryInitializationFailed()
    {
        if (CategoryInitializationStatus != CategoryInitializationStatus.InProgress)
        {
            throw new InvalidOperationException(
                $"無法從目前狀態記錄 Category Initialization 失敗：{CategoryInitializationStatus}。");
        }

        if (CategoryCatalogVersion is null)
        {
            throw new InvalidOperationException(
                "需要先設定 Category Catalog 版本才可記錄初始化失敗。");
        }

        var now = DateTime.UtcNow;
        CategoryInitializationStatus = CategoryInitializationStatus.RetryableFailure;
        CompletedAtUtc = null;
        LastAttemptAtUtc = now;
        UpdatedAtUtc = now;
    }

    public void CompleteCategoryInitialization()
    {
        if (CategoryInitializationStatus != CategoryInitializationStatus.InProgress)
        {
            throw new InvalidOperationException(
                $"無法從目前狀態完成 Category Initialization：{CategoryInitializationStatus}。");
        }

        if (CategoryCatalogVersion is null)
        {
            throw new InvalidOperationException(
                "需要先設定 Category Catalog 版本才可完成初始化。");
        }

        var now = DateTime.UtcNow;
        CategoryInitializationStatus = CategoryInitializationStatus.Completed;
        CompletedAtUtc = now;
        LastAttemptAtUtc = now;
        UpdatedAtUtc = now;
    }

    public void MarkNotRequired()
    {
        var now = DateTime.UtcNow;
        CategoryInitializationStatus = CategoryInitializationStatus.NotRequired;
        CategoryCatalogVersion = null;
        StartedAtUtc = null;
        CompletedAtUtc = null;
        LastAttemptAtUtc = null;
        UpdatedAtUtc = now;
    }

    private static void ValidateCatalogVersion(int catalogVersion)
    {
        if (catalogVersion <= 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(catalogVersion),
                "Category Catalog 版本必須大於零。");
        }
    }
}
