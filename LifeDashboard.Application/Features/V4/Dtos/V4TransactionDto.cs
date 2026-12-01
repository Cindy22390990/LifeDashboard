namespace LifeDashboard.Application.Features.V4.Dtos;

public sealed record V4TransactionItemDto(
    Guid Id,
    string? Note,
    decimal Amount,
    string TransactionType,
    DateOnly TransactionDate,
    Guid? AccountId,
    string? AccountName,
    Guid? CategoryId,
    string? CategoryName,
    Guid? ToAccountId = null,
    string? ToAccountName = null);

public sealed record TransactionListResponseDto(
    decimal TotalIncome,
    decimal TotalExpense,
    IReadOnlyList<V4TransactionItemDto> Items);

/// <summary>
/// POST /api/transactions 的請求。TransactionType 為 "Expense"、"Income" 或 "Transfer"。
/// </summary>
public sealed record CreateV4TransactionRequest(
    Guid AccountId,
    Guid? ToAccountId,
    Guid? CategoryId,
    decimal Amount,
    string? TransactionType,
    DateOnly TransactionDate,
    string? Note);

public sealed record QuickCreateTransactionRequest(
    decimal Amount,
    string? Note,
    int TransactionType);
