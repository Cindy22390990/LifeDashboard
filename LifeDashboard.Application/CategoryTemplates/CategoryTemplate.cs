using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.CategoryTemplates;

public sealed record CategoryTemplate(
    string TemplateKey,
    string Name,
    string Icon,
    bool SupportsExpense,
    bool SupportsIncome,
    BucketType? BucketType);

public static class CategoryTemplateKeys
{
    public const string Food = "FOOD";
    public const string Transport = "TRANSPORT";
    public const string Shopping = "SHOPPING";
    public const string Entertainment = "ENTERTAINMENT";
    public const string Salary = "SALARY";
}
