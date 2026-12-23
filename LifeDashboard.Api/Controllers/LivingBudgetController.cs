using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/budget/living")]
[Authorize]
public class LivingBudgetController : ControllerBase
{
    private readonly ILivingBudgetService _livingBudgetService;

    public LivingBudgetController(ILivingBudgetService livingBudgetService)
    {
        _livingBudgetService = livingBudgetService;
    }

    /// <summary>periodDate 省略時檢視本期。</summary>
    [HttpGet]
    public async Task<ActionResult<LivingBudgetReadDto>> Get(
        [FromQuery] DateOnly? currentDate,
        [FromQuery] DateOnly? periodDate)
    {
        if (!currentDate.HasValue)
        {
            return BadRequest(new { message = "currentDate 必須使用 yyyy-MM-dd 格式。" });
        }

        return Ok(await _livingBudgetService.GetAsync(
            User.GetUserId(),
            currentDate.Value,
            periodDate ?? currentDate.Value));
    }

    [HttpPut]
    public async Task<IActionResult> Enable(EnableLivingBudgetDto dto)
    {
        try
        {
            await _livingBudgetService.EnableAsync(User.GetUserId(), dto);
            return NoContent();
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete]
    public async Task<IActionResult> Disable()
    {
        await _livingBudgetService.DisableAsync(User.GetUserId());
        return NoContent();
    }
}
