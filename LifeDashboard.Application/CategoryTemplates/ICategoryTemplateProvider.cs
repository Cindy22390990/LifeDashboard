namespace LifeDashboard.Application.CategoryTemplates;

public interface ICategoryTemplateProvider
{
    IReadOnlyList<CategoryTemplate> GetTemplates();

    CategoryTemplate GetByKey(string key);
}
