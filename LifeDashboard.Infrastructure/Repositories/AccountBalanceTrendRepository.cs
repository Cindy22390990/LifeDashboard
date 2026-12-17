using LifeDashboard.Application.Models;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LifeDashboard.Infrastructure.Repositories;

// This is Account Balance Trend, not Net Worth.
public sealed class AccountBalanceTrendRepository : IAccountBalanceTrendRepository
{
    private readonly LifeDashboardDbContext _context;

    public AccountBalanceTrendRepository(LifeDashboardDbContext context)
    {
        _context = context;
    }

    public async Task<AccountBalanceTrendReadData> GetReadDataAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var accounts = await _context.Accounts
            .AsNoTracking()
            .Where(account =>
                account.UserId == userId &&
                !account.IsDeleted &&
                !account.IsSystemAccount)
            .Select(account => new AccountBalanceTrendAccountRecord(
                account.Id,
                account.CurrentBalance))
            .ToArrayAsync(cancellationToken);

        var transactions = await _context.Transactions
            .AsNoTracking()
            .Where(transaction =>
                transaction.UserId == userId &&
                !transaction.IsDeleted &&
                (transaction.Type == TransactionType.Income ||
                 transaction.Type == TransactionType.Expense ||
                 transaction.Type == TransactionType.Transfer))
            .Select(transaction => new AccountBalanceTrendTransactionRecord(
                transaction.AccountId,
                transaction.ToAccountId,
                transaction.Amount,
                transaction.Type,
                transaction.TransactionDate))
            .ToArrayAsync(cancellationToken);

        return new AccountBalanceTrendReadData(accounts, transactions);
    }
}
