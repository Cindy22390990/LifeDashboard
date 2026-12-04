using LifeDashboard.Api.Extensions;
using LifeDashboard.Application.Onboarding;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LifeDashboard.Api.Controllers;

[ApiController]
[Route("api/onboarding")]
[Authorize]
public sealed class OnboardingController : ControllerBase
{
    private readonly IOnboardingOrchestrator _onboardingOrchestrator;

    public OnboardingController(IOnboardingOrchestrator onboardingOrchestrator)
    {
        _onboardingOrchestrator = onboardingOrchestrator;
    }

    [HttpPost("initialize")]
    [ProducesResponseType(typeof(OnboardingStatusResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(OnboardingStatusResponseDto), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<OnboardingStatusResponseDto>> Initialize(
        CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        var current = await _onboardingOrchestrator.GetStatusAsync(userId, cancellationToken);
        if (current.Status != "Pending")
        {
            return Conflict(ToResponse(current));
        }

        var status = await _onboardingOrchestrator.InitializeAsync(userId, cancellationToken);
        return Ok(ToResponse(status));
    }

    [HttpPost("retry")]
    [ProducesResponseType(typeof(OnboardingStatusResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(OnboardingStatusResponseDto), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<OnboardingStatusResponseDto>> Retry(
        CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        var current = await _onboardingOrchestrator.GetStatusAsync(userId, cancellationToken);
        if (current.Status != "RetryableFailure")
        {
            return Conflict(ToResponse(current));
        }

        var status = await _onboardingOrchestrator.RetryAsync(userId, cancellationToken);
        return Ok(ToResponse(status));
    }

    [HttpGet("status")]
    [ProducesResponseType(typeof(OnboardingStatusResponseDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<OnboardingStatusResponseDto>> Status(
        CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        var status = await _onboardingOrchestrator.GetStatusAsync(userId, cancellationToken);

        return Ok(ToResponse(status));
    }

    private static OnboardingStatusResponseDto ToResponse(OnboardingStatusDto status)
    {
        return new OnboardingStatusResponseDto(
            status.Status,
            status.CatalogVersion,
            status.CanRetry,
            status.Initialized);
    }
}

public sealed record OnboardingStatusResponseDto(
    string Status,
    int? CatalogVersion,
    bool CanRetry,
    bool Initialized);
