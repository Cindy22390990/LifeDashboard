using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Features.V4.Services;

public sealed class UserPreferenceValidator
{
    private readonly IAccountRepository _accountRepository;
    private readonly ICategoryRepository _categoryRepository;

    public UserPreferenceValidator(
        IAccountRepository accountRepository,
        ICategoryRepository categoryRepository)
    {
        _accountRepository = accountRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task ValidateAsync(
        Guid userId,
        Guid? defaultExpenseAccountId,
        Guid? defaultCategoryId,
        CancellationToken cancellationToken)
    {
        await ValidateDefaultExpenseAccountAsync(
            userId,
            defaultExpenseAccountId,
            cancellationToken);

        if (defaultCategoryId.HasValue)
        {
            var category = await _categoryRepository.GetByIdAsync(
                defaultCategoryId.Value,
                userId);

            if (category is null)
            {
                throw new ArgumentException(
                    "Default category must be owned by the user.",
                    nameof(defaultCategoryId));
            }
        }
    }

    public async Task ValidateDefaultExpenseCategoryAsync(
        Guid userId,
        Guid? defaultExpenseCategoryId)
    {
        if (!defaultExpenseCategoryId.HasValue)
        {
            return;
        }

        var category = await _categoryRepository.GetByIdAsync(
            defaultExpenseCategoryId.Value,
            userId);

        if (category is null || !category.SupportsExpense)
        {
            throw new ArgumentException(
                "預設支出分類必須是您的分類，且支援支出。");
        }
    }

    public async Task ValidateDefaultExpenseAccountAsync(
        Guid userId,
        Guid? defaultExpenseAccountId,
        CancellationToken cancellationToken)
    {
        if (defaultExpenseAccountId.HasValue)
        {
            var account = await _accountRepository.GetByIdAsync(
                defaultExpenseAccountId.Value,
                userId,
                cancellationToken);

            if (account is null
                || account.IsDeleted
                || account.IsSystemAccount
                || account.Type != AccountType.Cashflow)
            {
                throw new ArgumentException(
                    "Default expense account must be an active Cashflow account owned by the user.",
                    nameof(defaultExpenseAccountId));
            }
        }
    }
}
