using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Features.V4.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/preferences")]
[Authorize]
public sealed class V4PreferencesController : ControllerBase
{
    private readonly IUserPreferenceService _preferenceService;

    public V4PreferencesController(IUserPreferenceService preferenceService)
    {
        _preferenceService = preferenceService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(UserPreferenceReadDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<UserPreferenceReadDto>> Get(
        CancellationToken cancellationToken)
    {
        var result = await _preferenceService.GetAsync(
            User.GetUserId(),
            cancellationToken);

        return Ok(result);
    }

    [HttpPut("default-expense-account")]
    [ProducesResponseType(typeof(UserPreferenceReadDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<UserPreferenceReadDto>> SetDefaultExpenseAccount(
        [FromBody] SetDefaultExpenseAccountRequestDto request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _preferenceService.SetDefaultExpenseAccountAsync(
                User.GetUserId(),
                request.DefaultExpenseAccountId,
                cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("default-expense-category")]
    [ProducesResponseType(typeof(UserPreferenceReadDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<UserPreferenceReadDto>> SetDefaultExpenseCategory(
        [FromBody] SetDefaultExpenseCategoryRequestDto request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _preferenceService.SetDefaultExpenseCategoryAsync(
                User.GetUserId(),
                request.DefaultExpenseCategoryId,
                cancellationToken);

            return Ok(result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
