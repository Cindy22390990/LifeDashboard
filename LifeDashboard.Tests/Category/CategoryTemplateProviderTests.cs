using LifeDashboard.Application.CategoryTemplates;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Tests.CategoryTemplates;

public sealed class CategoryTemplateProviderTests
{
    private readonly CategoryTemplateProvider _provider = new();

    [Fact]
    public void GetTemplates_returns_non_null_templates_with_unique_keys()
    {
        var templates = _provider.GetTemplates();
        var keys = templates
            .Select(template => template.TemplateKey)
            .ToArray();

        Assert.NotNull(templates);
        Assert.Equal(5, templates.Count);
        Assert.Equal(
            keys.Length,
            keys.Distinct(StringComparer.OrdinalIgnoreCase).Count());
        Assert.All(templates, template => Assert.NotNull(template));
    }

    [Theory]
    [InlineData(CategoryTemplateKeys.Food, "餐飲", true, false, BucketType.Living)]
    [InlineData(CategoryTemplateKeys.Transport, "交通", true, false, BucketType.Living)]
    [InlineData(CategoryTemplateKeys.Shopping, "購物", true, false, null)]
    [InlineData(
        CategoryTemplateKeys.Entertainment,
        "娛樂",
        true,
        false,
        BucketType.Entertainment)]
    [InlineData(CategoryTemplateKeys.Salary, "薪資", false, true, null)]
    public void GetByKey_returns_template_with_expected_values(
        string key,
        string expectedName,
        bool supportsExpense,
        bool supportsIncome,
        BucketType? bucketType)
    {
        var template = _provider.GetByKey(key);

        Assert.NotNull(template);
        Assert.Equal(key, template.TemplateKey);
        Assert.Equal(expectedName, template.Name);
        Assert.Equal(supportsExpense, template.SupportsExpense);
        Assert.Equal(supportsIncome, template.SupportsIncome);
        Assert.Equal(bucketType, template.BucketType);
    }

    [Fact]
    public void GetByKey_is_case_insensitive()
    {
        var template = _provider.GetByKey("food");

        Assert.Equal(CategoryTemplateKeys.Food, template.TemplateKey);
    }

    [Fact]
    public void GetByKey_throws_for_unknown_key()
    {
        Assert.Throws<KeyNotFoundException>(() => _provider.GetByKey("UNKNOWN"));
    }
}
