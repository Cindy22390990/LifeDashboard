using LifeDashboard.Application.Features.V4.Services;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using Moq;

namespace LifeDashboard.Tests.V4;

public sealed class UserPreferenceServiceTests
{
    [Fact]
    public async Task SaveAsync_persists_preference_after_cashflow_validation()
    {
        var userId = Guid.NewGuid();
        var account = new Account(
            userId,
            "Cashflow",
            AccountType.Cashflow,
            100m);
        var accountRepository = new Mock<IAccountRepository>();
        accountRepository
            .Setup(repository => repository.GetByIdAsync(account.Id, userId))
            .ReturnsAsync(account);
        var preferenceRepository = new Mock<IUserPreferenceRepository>();
        preferenceRepository
            .Setup(repository => repository.GetByUserIdAsync(
                userId,
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((UserPreference?)null);
        preferenceRepository
            .Setup(repository => repository.SaveAsync(
                It.IsAny<UserPreference>(),
                It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);
        var validator = new UserPreferenceValidator(
            accountRepository.Object,
            Mock.Of<ICategoryRepository>());
        var service = new UserPreferenceService(
            preferenceRepository.Object,
            validator);

        await service.SaveAsync(
            userId,
            account.Id,
            null,
            CancellationToken.None);

        preferenceRepository.Verify(
            repository => repository.SaveAsync(
                It.Is<UserPreference>(preference =>
                    preference.UserId == userId &&
                    preference.DefaultExpenseAccountId == account.Id),
                CancellationToken.None),
            Times.Once);
    }

    [Fact]
    public async Task SaveAsync_does_not_persist_non_cashflow_preference()
    {
        var userId = Guid.NewGuid();
        var account = new Account(
            userId,
            "Savings",
            AccountType.Saving,
            100m);
        var accountRepository = new Mock<IAccountRepository>();
        accountRepository
            .Setup(repository => repository.GetByIdAsync(account.Id, userId))
            .ReturnsAsync(account);
        var preferenceRepository = new Mock<IUserPreferenceRepository>();
        var service = new UserPreferenceService(
            preferenceRepository.Object,
            new UserPreferenceValidator(
                accountRepository.Object,
                Mock.Of<ICategoryRepository>()));

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.SaveAsync(
                userId,
                account.Id,
                null,
                CancellationToken.None));

        preferenceRepository.Verify(
            repository => repository.SaveAsync(
                It.IsAny<UserPreference>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task SetDefaultExpenseAccountAsync_preserves_default_category()
    {
        var userId = Guid.NewGuid();
        var account = new Account(
                userId,
                "Cashflow",
                AccountType.Cashflow,
                100m);
        var categoryId = Guid.NewGuid();
        var accountRepository = new Mock<IAccountRepository>();
        accountRepository
                .Setup(repository => repository.GetByIdAsync(account.Id, userId))
                .ReturnsAsync(account);
        var preferenceRepository = new Mock<IUserPreferenceRepository>();
        preferenceRepository
                .Setup(repository => repository.GetByUserIdAsync(
                    userId,
                    It.IsAny<CancellationToken>()))
                .ReturnsAsync(new UserPreference(userId, null, categoryId));
        preferenceRepository
                .Setup(repository => repository.SaveAsync(
                    It.IsAny<UserPreference>(),
                    It.IsAny<CancellationToken>()))
                .Returns(Task.CompletedTask);
        var service = new UserPreferenceService(
                preferenceRepository.Object,
                new UserPreferenceValidator(
                    accountRepository.Object,
                    Mock.Of<ICategoryRepository>()));

        var result = await service.SetDefaultExpenseAccountAsync(
                userId,
                account.Id,
                CancellationToken.None);

        Assert.Equal(account.Id, result.DefaultExpenseAccountId);
        preferenceRepository.Verify(
                repository => repository.SaveAsync(
                    It.Is<UserPreference>(preference =>
                        preference.DefaultExpenseAccountId == account.Id
                        && preference.DefaultCategoryId == categoryId),
                    CancellationToken.None),
                Times.Once);
    }

    [Fact]
    public async Task ClearDefaultExpenseAccountIfMatchesAsync_preserves_category()
    {
        var userId = Guid.NewGuid();
        var accountId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        var preferenceRepository = new Mock<IUserPreferenceRepository>();
        preferenceRepository
                .Setup(repository => repository.GetByUserIdAsync(
                    userId,
                    It.IsAny<CancellationToken>()))
                .ReturnsAsync(new UserPreference(userId, accountId, categoryId));
        preferenceRepository
                .Setup(repository => repository.SaveAsync(
                    It.IsAny<UserPreference>(),
                    It.IsAny<CancellationToken>()))
                .Returns(Task.CompletedTask);
        var service = new UserPreferenceService(
                preferenceRepository.Object,
                new UserPreferenceValidator(
                    Mock.Of<IAccountRepository>(),
                    Mock.Of<ICategoryRepository>()));

        await service.ClearDefaultExpenseAccountIfMatchesAsync(
                userId,
                accountId,
                CancellationToken.None);

        preferenceRepository.Verify(
                repository => repository.SaveAsync(
                    It.Is<UserPreference>(preference =>
                        preference.DefaultExpenseAccountId == null
                        && preference.DefaultCategoryId == categoryId),
                    CancellationToken.None),
                Times.Once);
    }

    [Fact]
    public async Task ClearDefaultExpenseAccountIfMatchesAsync_does_not_change_other_default()
    {
        var userId = Guid.NewGuid();
        var preferenceAccountId = Guid.NewGuid();
        var preferenceRepository = new Mock<IUserPreferenceRepository>();
        preferenceRepository
                .Setup(repository => repository.GetByUserIdAsync(
                    userId,
                    It.IsAny<CancellationToken>()))
                .ReturnsAsync(new UserPreference(userId, preferenceAccountId));
        var service = new UserPreferenceService(
                preferenceRepository.Object,
                new UserPreferenceValidator(
                    Mock.Of<IAccountRepository>(),
                    Mock.Of<ICategoryRepository>()));

        await service.ClearDefaultExpenseAccountIfMatchesAsync(
                userId,
                Guid.NewGuid(),
                CancellationToken.None);

        preferenceRepository.Verify(
                repository => repository.SaveAsync(
                    It.IsAny<UserPreference>(),
                    It.IsAny<CancellationToken>()),
                Times.Never);
    }
}
