using LifeDashboard.Application.Models;
using LifeDashboard.Application.Models.DTOs;

namespace LifeDashboard.Application.Services.Interfaces;

public interface IAccountBalanceTrendService
{
    Task<AccountBalanceTrendDto> GetAccountBalanceTrendAsync(
        Guid userId,
        ReportRangeType rangeType,
        DateOnly date,
        CancellationToken cancellationToken = default);
}
