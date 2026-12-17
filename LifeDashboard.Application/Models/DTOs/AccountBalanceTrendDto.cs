using LifeDashboard.Application.Models;

namespace LifeDashboard.Application.Models.DTOs;

public sealed record AccountBalanceTrendPointDto(
    DateOnly Date,
    decimal TotalBalance);

public sealed record AccountBalanceTrendDto(
    ReportRangeType RangeType,
    DateOnly StartDate,
    DateOnly? EndDate,
    IReadOnlyList<AccountBalanceTrendPointDto> DataPoints);
