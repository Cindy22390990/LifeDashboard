using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Repositories.Interfaces;

public interface IAccountRepository
{

    Task<IEnumerable<Account>> GetAllAsync(
        Guid userId,
        CancellationToken cancellationToken = default);


    Task<Account?> GetByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken = default);


    Task AddAsync(
        Account account,
        CancellationToken cancellationToken = default);


    Task UpdateAsync(
        Account account,
        CancellationToken cancellationToken = default);


    Task DeleteAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken = default);


    Task SaveChangesAsync(CancellationToken cancellationToken = default);

}