using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.CategoryTemplates;

public sealed class CategoryTemplateProvider : ICategoryTemplateProvider
{
    private static readonly IReadOnlyList<CategoryTemplate> Templates =
        Array.AsReadOnly<CategoryTemplate>(
        [
            new CategoryTemplate(
                CategoryTemplateKeys.Food,
                "餐飲",
                "🍱",
                true,
                false,
                BucketType.Living),
            new CategoryTemplate(
                CategoryTemplateKeys.Transport,
                "交通",
                "🚇",
                true,
                false,
                BucketType.Living),
            new CategoryTemplate(
                CategoryTemplateKeys.Shopping,
                "購物",
                "🛍️",
                true,
                false,
                null), // TODO: Select a BucketType; shopping may be essential or discretionary.
            new CategoryTemplate(
                CategoryTemplateKeys.Entertainment,
                "娛樂",
                "🎮",
                true,
                false,
                BucketType.Entertainment),
            new CategoryTemplate(
                CategoryTemplateKeys.Salary,
                "薪資",
                "💰",
                false,
                true,
                null) // TODO: Category currently requires a BucketType, but income has no natural bucket.
        ]);

    private static readonly IReadOnlyDictionary<string, CategoryTemplate> TemplatesByKey =
        Templates.ToDictionary(
            template => template.TemplateKey,
            StringComparer.OrdinalIgnoreCase);

    public IReadOnlyList<CategoryTemplate> GetTemplates() => Templates;

    public CategoryTemplate GetByKey(string key)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(key);

        if (TemplatesByKey.TryGetValue(key.Trim(), out var template))
        {
            return template;
        }

        throw new KeyNotFoundException($"Category template '{key}' was not found.");
    }
}
