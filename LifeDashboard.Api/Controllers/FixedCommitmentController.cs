using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Exceptions;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Globalization;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/fixed-commitments")]
[Authorize]
public class FixedCommitmentController : ControllerBase
{
    private readonly IFixedCommitmentService _fixedCommitmentService;

    public FixedCommitmentController(IFixedCommitmentService fixedCommitmentService)
    {
        _fixedCommitmentService = fixedCommitmentService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FixedCommitmentDto>>> GetFixedCommitments()
    {
        var userId = User.GetUserId();
        return Ok(await _fixedCommitmentService.GetAllAsync(userId));
    }

    [HttpGet("summary")]
    public async Task<ActionResult<FixedCommitmentSummaryDto>> GetSummary(
        [FromQuery] string month)
    {
        if (!TryParseMonth(month, out var selectedMonth))
        {
            return BadRequest(new { message = "月份必須使用 yyyy-MM 格式。" });
        }

        var userId = User.GetUserId();
        return Ok(await _fixedCommitmentService.GetSummaryAsync(userId, selectedMonth));
    }

    [HttpPost]
    public async Task<ActionResult<FixedCommitmentDto>> CreateFixedCommitment(
        CreateFixedCommitmentDto dto)
    {
        var userId = User.GetUserId();
        try
        {
            var commitment = await _fixedCommitmentService.CreateAsync(userId, dto);
            return StatusCode(StatusCodes.Status201Created, commitment);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateFixedCommitment(
        Guid id,
        UpdateFixedCommitmentDto dto)
    {
        try
        {
            var userId = User.GetUserId();
            await _fixedCommitmentService.UpdateAsync(id, userId, dto);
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

    [HttpPost("{id:guid}/payments")]
    public async Task<IActionResult> MarkPaid(Guid id, PayFixedCommitmentDto dto)
    {
        try
        {
            await _fixedCommitmentService.MarkPaidAsync(
                id,
                User.GetUserId(),
                dto.PaymentDate!.Value);
            return NoContent();
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
        catch (Exception exception) when (
            exception is ArgumentException or InsufficientFundsException)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpDelete("{id:guid}/payments/{month}")]
    public async Task<IActionResult> UnmarkPaid(Guid id, string month)
    {
        if (!TryParseMonth(month, out var selectedMonth))
        {
            return BadRequest(new { message = "月份必須使用 yyyy-MM 格式。" });
        }

        try
        {
            await _fixedCommitmentService.UnmarkPaidAsync(
                id,
                User.GetUserId(),
                selectedMonth);
            return NoContent();
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
    }

    private static bool TryParseMonth(string month, out DateOnly result) =>
        DateOnly.TryParseExact(
            $"{month}-01",
            "yyyy-MM-dd",
            CultureInfo.InvariantCulture,
            DateTimeStyles.None,
            out result);

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteFixedCommitment(Guid id)
    {
        try
        {
            var userId = User.GetUserId();
            await _fixedCommitmentService.DeleteAsync(id, userId);
            return NoContent();
        }
        catch (KeyNotFoundException exception)
        {
            return NotFound(new { message = exception.Message });
        }
    }
}
