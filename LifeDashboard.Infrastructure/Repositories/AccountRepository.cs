using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LifeDashboard.Infrastructure.Repositories;

    // 帳戶資料存取實作
    // 實作 IAccountRepository，負責直接與 DbContext (SQL Server) 溝通
    public class AccountRepository : IAccountRepository
{
    private readonly LifeDashboardDbContext _context;

    public AccountRepository(LifeDashboardDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Account>> GetAllAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Accounts
            .Where(a => a.UserId == userId && !a.IsDeleted)
            .OrderByDescending(a => a.CreatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public async Task<Account?> GetByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Accounts
            .FirstOrDefaultAsync(
                a =>
                a.Id == id &&
                a.UserId == userId,
                cancellationToken);
    }

    public async Task AddAsync(
        Account account,
        CancellationToken cancellationToken = default)
    {
        await _context.Accounts.AddAsync(account, cancellationToken);
    }

    public async Task UpdateAsync(
        Account account,
        CancellationToken cancellationToken = default)
    {
        _context.Accounts.Update(account);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task DeleteAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var account =
            await _context.Accounts
            .FirstOrDefaultAsync(
                a =>
                a.Id == id &&
                a.UserId == userId,
                cancellationToken);


        if(account == null)
        {
            throw new KeyNotFoundException(
                "找不到指定帳戶");
        }


        account.MarkAsDeleted();


        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
}