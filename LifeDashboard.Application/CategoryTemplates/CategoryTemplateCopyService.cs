using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.CategoryTemplates;

public sealed class CategoryTemplateCopyService : ICategoryTemplateCopyService
{
    private static readonly HashSet<string> DefaultTemplateKeys =
        new(StringComparer.OrdinalIgnoreCase)
        {
            CategoryTemplateKeys.Food,
            CategoryTemplateKeys.Transport,
            CategoryTemplateKeys.Entertainment
        };

    private readonly ICategoryTemplateProvider _templateProvider;
    private readonly ICategoryRepository _categoryRepository;

    public CategoryTemplateCopyService(
        ICategoryTemplateProvider templateProvider,
        ICategoryRepository categoryRepository)
    {
        _templateProvider = templateProvider;
        _categoryRepository = categoryRepository;
    }

    public async Task<IReadOnlyList<Category>> CopyDefaultCategoriesAsync(Guid userId)
    {
        ArgumentOutOfRangeException.ThrowIfEqual(userId, Guid.Empty);

        var templates = _templateProvider.GetTemplates();
        var existingCategories = await _categoryRepository.GetAllAsync(userId);
        var existingSourceTemplateKeys = new HashSet<string>(
            existingCategories
                .Select(category => category.SourceTemplateKey)
                .OfType<string>(),
            StringComparer.OrdinalIgnoreCase);
        var createdCategories = new List<Category>();

        foreach (var template in templates)
        {
            if (!DefaultTemplateKeys.Contains(template.TemplateKey))
            {
                continue;
            }

            if (template.BucketType is not { } bucketType)
            {
                throw new InvalidOperationException(
                    $"Category template '{template.TemplateKey}' does not have a valid BucketType.");
            }

            if (!existingSourceTemplateKeys.Add(template.TemplateKey))
            {
                continue;
            }

            var category = Category.CreateFromTemplate(
                userId,
                template.Name,
                template.Icon,
                bucketType,
                template.SupportsExpense,
                template.SupportsIncome,
                template.TemplateKey);

            await _categoryRepository.AddAsync(category);
            createdCategories.Add(category);
        }

        if (createdCategories.Count > 0)
        {
            await _categoryRepository.SaveChangesAsync();
        }

        return createdCategories.AsReadOnly();
    }
}
