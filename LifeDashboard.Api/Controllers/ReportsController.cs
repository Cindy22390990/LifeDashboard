using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Models;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;
    private readonly IAccountBalanceTrendService _accountBalanceTrendService;

    public ReportsController(
        IReportService reportService,
        IAccountBalanceTrendService accountBalanceTrendService)
    {
        _reportService = reportService;
        _accountBalanceTrendService = accountBalanceTrendService;
    }

    [HttpGet("monthly")]
    public async Task<ActionResult<MonthlyReportDto>> GetMonthlyReport(
        [FromQuery] int year,
        [FromQuery] int month)
    {
        try
        {
            var userId = User.GetUserId();
            var report = await _reportService.GetMonthlyReportAsync(
                userId,
                year,
                month);

            return Ok(report);
        }
        catch (ArgumentOutOfRangeException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("range")]
    public async Task<ActionResult<MonthlyReportDto>> GetReportForRange(
        [FromQuery, BindRequired] ReportRangeType type,
        [FromQuery, BindRequired] DateOnly date)
    {
        try
        {
            var userId = User.GetUserId();
            var report = await _reportService.GetReportForRangeAsync(
                userId,
                type,
                date);

            return Ok(report);
        }
        catch (ArgumentOutOfRangeException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("account-balance-trend")]
    public async Task<ActionResult<AccountBalanceTrendDto>> GetAccountBalanceTrend(
        [FromQuery, BindRequired] ReportRangeType type,
        [FromQuery, BindRequired] DateOnly date,
        CancellationToken cancellationToken)
    {
        try
        {
            var userId = User.GetUserId();
            var trend = await _accountBalanceTrendService.GetAccountBalanceTrendAsync(
                userId,
                type,
                date,
                cancellationToken);

            return Ok(trend);
        }
        catch (ArgumentOutOfRangeException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }
}
