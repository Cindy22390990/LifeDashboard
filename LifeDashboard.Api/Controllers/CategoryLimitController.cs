using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/budget/category-limits")]
[Authorize]
public class CategoryLimitController : ControllerBase
{
    private readonly ICategoryLimitService _categoryLimitService;

    public CategoryLimitController(ICategoryLimitService categoryLimitService)
    {
        _categoryLimitService = categoryLimitService;
    }

    [HttpGet]
    public async Task<ActionResult<CategoryLimitsReadDto>> Get(
        [FromQuery] DateOnly? currentDate)
    {
        if (!currentDate.HasValue)
        {
            return BadRequest(new { message = "currentDate 必須使用 yyyy-MM-dd 格式。" });
        }

        try
        {
            return Ok(await _categoryLimitService.GetAsync(
                User.GetUserId(),
                currentDate.Value));
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
    }

    [HttpGet("suggestions")]
    public async Task<ActionResult<CategoryLimitSuggestionsDto>> GetSuggestions(
        [FromQuery] DateOnly? currentDate)
    {
        if (!currentDate.HasValue)
        {
            return BadRequest(new { message = "currentDate 必須使用 yyyy-MM-dd 格式。" });
        }

        try
        {
            return Ok(await _categoryLimitService.GetSuggestionsAsync(
                User.GetUserId(),
                currentDate.Value));
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
    }

    [HttpPut]
    public async Task<IActionResult> Update(UpdateCategoryLimitsDto dto)
    {
        try
        {
            await _categoryLimitService.UpdateAsync(User.GetUserId(), dto);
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
}
