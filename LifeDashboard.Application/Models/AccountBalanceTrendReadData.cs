using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Models;

public sealed record AccountBalanceTrendAccountRecord(
    Guid Id,
    decimal CurrentBalance);

public sealed record AccountBalanceTrendTransactionRecord(
    Guid AccountId,
    Guid? ToAccountId,
    decimal Amount,
    TransactionType Type,
    DateOnly TransactionDate);

public sealed record AccountBalanceTrendReadData(
    IReadOnlyList<AccountBalanceTrendAccountRecord> Accounts,
    IReadOnlyList<AccountBalanceTrendTransactionRecord> Transactions);
