using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Domain.Entities;

public sealed class UserOnboarding
{
    private UserOnboarding()
    {
    }

    public UserOnboarding(Guid userId, int catalogVersion)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId 不可為空值。", nameof(userId));
        }

        Id = Guid.NewGuid();
        UserId = userId;
        UpdatedAtUtc = DateTime.UtcNow;
        StartCategoryInitialization(catalogVersion);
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
