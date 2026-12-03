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

    [HttpPost("retry")]
    [ProducesResponseType(typeof(OnboardingRetryResponseDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<OnboardingRetryResponseDto>> Retry(
        CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        await _onboardingOrchestrator.EnsureInitializedAsync(userId);

        return Ok(new OnboardingRetryResponseDto(
            Success: true,
            InitializationStatus: "Completed"));
    }

    [HttpGet("status")]
    [ProducesResponseType(typeof(OnboardingStatusResponseDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<OnboardingStatusResponseDto>> Status(
        CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        var status = await _onboardingOrchestrator.GetStatusAsync(userId);

        return Ok(new OnboardingStatusResponseDto(
            status.Status,
            status.CatalogVersion,
            status.CanRetry,
            status.Initialized));
    }
}

public sealed record OnboardingRetryResponseDto(
    bool Success,
    string InitializationStatus);

public sealed record OnboardingStatusResponseDto(
    string Status,
    int? CatalogVersion,
    bool CanRetry,
    bool Initialized);
