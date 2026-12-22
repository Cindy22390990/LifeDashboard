using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/budget-plans")]
[Authorize]
public sealed class BudgetPlanController : ControllerBase
{
    private readonly IBudgetPlanService _budgetPlanService;

    public BudgetPlanController(IBudgetPlanService budgetPlanService)
    {
        _budgetPlanService = budgetPlanService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<BudgetPlanResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<IReadOnlyList<BudgetPlanResponseDto>>> GetBudgetPlans(
        CancellationToken cancellationToken)
    {
        var plans = await _budgetPlanService.GetBudgetPlansAsync(
            User.GetUserId(),
            cancellationToken);

        return Ok(plans);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(BudgetPlanResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<BudgetPlanResponseDto>> GetBudgetPlanById(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            var plan = await _budgetPlanService.GetBudgetPlanByIdAsync(
                id,
                User.GetUserId(),
                cancellationToken);

            return Ok(plan);
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
    }

    [HttpPost]
    [ProducesResponseType(typeof(BudgetPlanResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<BudgetPlanResponseDto>> CreateBudgetPlan(
        CreateBudgetPlanRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var plan = await _budgetPlanService.CreateBudgetPlanAsync(
                User.GetUserId(),
                request,
                cancellationToken);

            return CreatedAtAction(
                nameof(GetBudgetPlanById),
                new { id = plan.Id },
                plan);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateBudgetPlan(
        Guid id,
        UpdateBudgetPlanRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            await _budgetPlanService.UpdateBudgetPlanAsync(
                id,
                User.GetUserId(),
                request,
                cancellationToken);

            return NoContent();
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteBudgetPlan(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            await _budgetPlanService.DeleteBudgetPlanAsync(
                id,
                User.GetUserId(),
                cancellationToken);

            return NoContent();
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
    }
}
