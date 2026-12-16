using LifeDashboard.Application.Features.V4.Interfaces;
using LifeDashboard.Application.Features.V4.Models;
using LifeDashboard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LifeDashboard.Infrastructure.Repositories;

public sealed class V4AccountsReader : IV4AccountsReader
{
    private readonly LifeDashboardDbContext _context;

    public V4AccountsReader(LifeDashboardDbContext context)
    {
        _context = context;
    }

    public async Task<AccountsReadProjection> GetAccountsAsync(
        Guid userId,
        CancellationToken cancellationToken,
        bool includeDisabled = false)
    {
        var accounts = await _context.Accounts
            .AsNoTracking()
            .Where(account =>
                account.UserId == userId &&
                !account.IsSystemAccount &&
                (includeDisabled || !account.IsDeleted))
            .OrderBy(account => account.Name)
            .Select(account => new AccountReadProjection(
                account.Id,
                account.Name,
                account.Type,
                account.CurrentBalance,
                account.IsDeleted,
                account.IconKey))
            .ToArrayAsync(cancellationToken);

        var totalAssets = accounts
            .Where(account => !account.IsDisabled)
            .Sum(account => account.Balance);

        return new AccountsReadProjection(totalAssets, accounts);
    }
}
