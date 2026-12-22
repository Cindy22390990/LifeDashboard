using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/budget/radar")]
[Authorize]
public class BudgetRadarController : ControllerBase
{
    private readonly IBudgetRadarService _budgetRadarService;

    public BudgetRadarController(IBudgetRadarService budgetRadarService)
    {
        _budgetRadarService = budgetRadarService;
    }

    /// <summary>Returns recorded Budget Radar data for the payday period containing the requested date.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(BudgetRadarReadDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<BudgetRadarReadDto>> GetRadarState(
        [FromQuery] DateOnly? currentDate)
    {
        if (!currentDate.HasValue)
        {
            return BadRequest(new { message = "currentDate is required in yyyy-MM-dd format." });
        }

        try
        {
            var userId = User.GetUserId();
            return Ok(await _budgetRadarService.GetBudgetRadarReadAsync(userId, currentDate.Value));
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
    }
}
