using LifeDashboard.Application.CategoryTemplates;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using Moq;

namespace LifeDashboard.Tests.CategoryTemplates;

public sealed class CategoryTemplateCopyServiceTests
{
    [Fact]
    public async Task CopyDefaultCategoriesAsync_creates_only_approved_templates_for_user()
    {
        var userId = Guid.NewGuid();
        var categories = new List<Category>();
        var repository = CreateRepository(categories);
        var service = new CategoryTemplateCopyService(
            new CategoryTemplateProvider(),
            repository.Object);

        var created = await service.CopyDefaultCategoriesAsync(userId);

        Assert.Equal(3, created.Count);
        Assert.Contains(created, category => category.Name == "餐飲");
        Assert.Contains(created, category => category.Name == "交通");
        Assert.Contains(created, category => category.Name == "娛樂");
        Assert.All(created, category => Assert.Equal(userId, category.UserId));
        Assert.DoesNotContain(created, category =>
            category.Name is "購物" or "薪資");

        var food = Assert.Single(created, category => category.Name == "餐飲");
        Assert.Equal("🍱", food.Icon);
        Assert.Equal(BucketType.Living, food.BucketType);
        Assert.Equal(CategoryTemplateKeys.Food, food.SourceTemplateKey);
        Assert.True(food.SupportsExpense);
        Assert.False(food.SupportsIncome);

        var transport = Assert.Single(created, category => category.Name == "交通");
        Assert.Equal(BucketType.Living, transport.BucketType);
        Assert.Equal(CategoryTemplateKeys.Transport, transport.SourceTemplateKey);

        var entertainment = Assert.Single(created, category => category.Name == "娛樂");
        Assert.Equal(BucketType.Entertainment, entertainment.BucketType);
        Assert.Equal(CategoryTemplateKeys.Entertainment, entertainment.SourceTemplateKey);

        Assert.Equal(3, categories.Count);
        repository.Verify(repo => repo.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task CopyDefaultCategoriesAsync_skips_existing_template_keys_when_retried()
    {
        var userId = Guid.NewGuid();
        var categories = new List<Category>();
        var repository = CreateRepository(categories);
        var service = new CategoryTemplateCopyService(
            new CategoryTemplateProvider(),
            repository.Object);

        var firstRun = await service.CopyDefaultCategoriesAsync(userId);
        var secondRun = await service.CopyDefaultCategoriesAsync(userId);

        Assert.Equal(3, firstRun.Count);
        Assert.Empty(secondRun);
        Assert.Equal(3, categories.Count);
        repository.Verify(repo => repo.AddAsync(It.IsAny<Category>()), Times.Exactly(3));
        repository.Verify(repo => repo.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task CopyDefaultCategoriesAsync_does_not_skip_same_name_custom_category()
    {
        var userId = Guid.NewGuid();
        var categories = new List<Category>
        {
            new(
                userId,
                "餐飲",
                "🍜",
                BucketType.Living,
                supportsExpense: true,
                supportsIncome: false)
        };
        var repository = CreateRepository(categories);
        var service = new CategoryTemplateCopyService(
            new CategoryTemplateProvider(),
            repository.Object);

        var created = await service.CopyDefaultCategoriesAsync(userId);

        Assert.Equal(3, created.Count);
        Assert.Equal(4, categories.Count);
        var copiedFood = Assert.Single(
            created,
            category => category.SourceTemplateKey == CategoryTemplateKeys.Food);
        Assert.Equal("餐飲", copiedFood.Name);
        Assert.Null(categories[0].SourceTemplateKey);
    }

    private static Mock<ICategoryRepository> CreateRepository(
        List<Category> categories)
    {
        var repository = new Mock<ICategoryRepository>();
        repository
            .Setup(repo => repo.GetAllAsync(It.IsAny<Guid>()))
            .ReturnsAsync(() => categories);
        repository
            .Setup(repo => repo.AddAsync(It.IsAny<Category>()))
            .Callback<Category>(category => categories.Add(category))
            .Returns(Task.CompletedTask);
        repository
            .Setup(repo => repo.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        return repository;
    }
}
