using LifeDashboard.Application.Models;

namespace LifeDashboard.Application.Repositories.Interfaces;

public interface IAccountBalanceTrendRepository
{
    Task<AccountBalanceTrendReadData> GetReadDataAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}
