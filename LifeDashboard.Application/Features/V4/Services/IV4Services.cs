using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Features.V4.Interfaces;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Features.V4.Services;

public interface IV4HomeService
{
    Task<DashboardV4HomeDto> GetHomeAsync(
        Guid userId,
        DateOnly businessDate,
        CancellationToken cancellationToken);
}

public interface IV4MeAssetsService
{
    Task<MeAssetsDto> GetMeAssetsAsync(
        Guid userId,
        CancellationToken cancellationToken);
}

public interface IV4AccountsService
{
    Task<AccountsReadDto> GetAccountsAsync(
        Guid userId,
        CancellationToken cancellationToken,
        bool includeDisabled = false);

    Task<AccountMutationResponseDto> GetAccountByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken);

    Task<AccountMutationResponseDto> CreateAccountAsync(
        Guid userId,
        CreateAccountRequestDto request,
        CancellationToken cancellationToken);

    Task UpdateAccountAsync(
        Guid id,
        Guid userId,
        UpdateAccountRequestDto request,
        CancellationToken cancellationToken);

    Task DeleteAccountAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken);

    Task RestoreAccountAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken);
}

public interface IV4DashboardSummaryService
{
    Task<DashboardSummaryReadDto> GetSummaryAsync(
        Guid userId,
        CancellationToken cancellationToken);
}

public interface IV4CategoriesService
{
    Task<IReadOnlyList<CategoryReadDto>> GetCategoriesAsync(
        Guid userId,
        CancellationToken cancellationToken);
}

public interface IV4TransactionService
{
    Task<TransactionListResponseDto> GetTransactionsAsync(
        Guid userId,
        V4TransactionQuery query,
        CancellationToken cancellationToken);

    Task<V4TransactionItemDto> QuickCreateAsync(
        Guid userId,
        QuickCreateTransactionRequest request,
        DateOnly businessDate,
        CancellationToken cancellationToken);

    /// <param name="utcToday">伺服器 UTC 今天；用來檢查未來日期。</param>
    Task<V4TransactionItemDto> CreateAsync(
        Guid userId,
        CreateV4TransactionRequest request,
        DateOnly utcToday,
        CancellationToken cancellationToken);

    Task DeleteAsync(
        Guid userId,
        Guid id,
        CancellationToken cancellationToken);
}

public interface IUserPreferenceService
{
    Task<UserPreferenceReadDto> GetAsync(
        Guid userId,
        CancellationToken cancellationToken);

    Task SaveAsync(
        Guid userId,
        Guid? defaultExpenseAccountId,
        Guid? defaultCategoryId,
        CancellationToken cancellationToken);

    Task<UserPreferenceReadDto> SetDefaultExpenseAccountAsync(
        Guid userId,
        Guid? defaultExpenseAccountId,
        CancellationToken cancellationToken);

    Task<UserPreferenceReadDto> SetDefaultExpenseCategoryAsync(
        Guid userId,
        Guid? defaultExpenseCategoryId,
        CancellationToken cancellationToken);

    Task ClearDefaultExpenseAccountIfMatchesAsync(
        Guid userId,
        Guid accountId,
        CancellationToken cancellationToken);
}

public interface ITransactionDefaultResolver
{
    Task<CreateTransactionDto> ResolveAsync(
        Guid userId,
        decimal amount,
        string? note,
        LifeDashboard.Domain.Enums.TransactionType transactionType,
        DateOnly businessDate,
        CancellationToken cancellationToken);
}
