using LifeDashboard.Application.Models;
using LifeDashboard.Application.Models.DTOs;

namespace LifeDashboard.Application.Services.Interfaces;

public interface IReportService
{
    Task<MonthlyReportDto> GetMonthlyReportAsync(
        Guid userId,
        int year,
        int month);

    Task<MonthlyReportDto> GetReportForRangeAsync(
        Guid userId,
        ReportRangeType rangeType,
        DateOnly date);
}
