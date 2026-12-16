using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Features.V4.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/accounts")]
[Authorize]
public sealed class V4AccountsController : ControllerBase
{
    private readonly IV4AccountsService _accountsService;

    public V4AccountsController(IV4AccountsService accountsService)
    {
        _accountsService = accountsService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(AccountsReadDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<AccountsReadDto>> GetAccounts(
        [FromQuery] bool includeDisabled = false,
        CancellationToken cancellationToken = default)
    {
        var result = await _accountsService.GetAccountsAsync(
            User.GetUserId(),
            cancellationToken,
            includeDisabled);

        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(AccountMutationResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AccountMutationResponseDto>> GetAccountById(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _accountsService.GetAccountByIdAsync(
                id,
                User.GetUserId(),
                cancellationToken);

            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpPost]
    [ProducesResponseType(typeof(AccountMutationResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AccountMutationResponseDto>> CreateAccount(
        [FromBody] CreateAccountRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _accountsService.CreateAccountAsync(
            User.GetUserId(),
            request,
            cancellationToken);

        return CreatedAtAction(
            nameof(GetAccountById),
            new { id = result.Id },
            result);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateAccount(
        Guid id,
        [FromBody] UpdateAccountRequestDto request,
        CancellationToken cancellationToken)
    {
        try
        {
            await _accountsService.UpdateAccountAsync(
                id,
                User.GetUserId(),
                request,
                cancellationToken);

            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (DbUpdateConcurrencyException)
        {
            return Conflict(new
            {
                message = "帳戶資料已由其他操作更新，請重新載入後再試。"
            });
        }
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> DeleteAccount(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            await _accountsService.DeleteAccountAsync(
                id,
                User.GetUserId(),
                cancellationToken);

            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (DbUpdateConcurrencyException)
        {
            return Conflict(new
            {
                message = "帳戶資料已由其他操作更新，請重新載入後再試。"
            });
        }
    }

    [HttpPut("{id:guid}/restore")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> RestoreAccount(
        Guid id,
        CancellationToken cancellationToken)
    {
        try
        {
            await _accountsService.RestoreAccountAsync(
                id,
                User.GetUserId(),
                cancellationToken);

            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (DbUpdateConcurrencyException)
        {
            return Conflict(new
            {
                message = "帳戶資料已由其他操作更新，請重新載入後再試。"
            });
        }
    }
}
