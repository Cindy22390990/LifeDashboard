using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.CategoryTemplates;

public interface ICategoryTemplateCopyService
{
    Task<IReadOnlyList<Category>> CopyDefaultCategoriesAsync(Guid userId);
}
