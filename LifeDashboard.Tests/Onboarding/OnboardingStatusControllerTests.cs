using System.Net;
using LifeDashboard.Api.Controllers;
using LifeDashboard.Application.Onboarding;
using LifeDashboard.Tests.Helpers;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Moq;
using System.Security.Claims;

namespace LifeDashboard.Tests.Onboarding;

public sealed class OnboardingStatusControllerTests
{
    [Fact]
    public async Task Status_authenticated_calls_orchestrator_once()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new OnboardingStatusDto(
                "InProgress",
                1,
                CanRetry: false,
                Initialized: false));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Status(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingStatusResponseDto>(ok.Value);
        Assert.Equal("InProgress", response.Status);
        Assert.Equal(1, response.CatalogVersion);
        Assert.False(response.CanRetry);
        Assert.False(response.Initialized);
        orchestrator.Verify(
            service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Status_retryable_failure_returns_can_retry()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new OnboardingStatusDto(
                "RetryableFailure",
                1,
                CanRetry: true,
                Initialized: false));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Status(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingStatusResponseDto>(ok.Value);
        Assert.Equal("RetryableFailure", response.Status);
        Assert.True(response.CanRetry);
        Assert.False(response.Initialized);
    }

    [Fact]
    public async Task Status_pending_returns_not_initialized_and_not_retryable()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new OnboardingStatusDto(
                "Pending",
                null,
                CanRetry: false,
                Initialized: false));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Status(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingStatusResponseDto>(ok.Value);
        Assert.Equal("Pending", response.Status);
        Assert.Null(response.CatalogVersion);
        Assert.False(response.CanRetry);
        Assert.False(response.Initialized);
    }

    [Fact]
    public async Task Status_completed_returns_initialized()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new OnboardingStatusDto(
                "Completed",
                1,
                CanRetry: false,
                Initialized: true));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Status(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingStatusResponseDto>(ok.Value);
        Assert.Equal("Completed", response.Status);
        Assert.False(response.CanRetry);
        Assert.True(response.Initialized);
    }

    [Fact]
    public async Task Status_without_jwt_returns_unauthorized()
    {
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        using var factory = new CustomWebApplicationFactory()
            .WithWebHostBuilder(builder =>
            {
                builder.ConfigureServices(services =>
                {
                    services.RemoveAll<IOnboardingOrchestrator>();
                    services.AddSingleton(orchestrator.Object);
                });
            });
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/onboarding/status");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        orchestrator.Verify(
            service => service.GetStatusAsync(
                It.IsAny<Guid>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    private static OnboardingController CreateController(
        IOnboardingOrchestrator orchestrator,
        Guid userId)
    {
        var principal = new ClaimsPrincipal(
            new ClaimsIdentity(
                [new Claim(ClaimTypes.NameIdentifier, userId.ToString())],
                "Test"));

        return new OnboardingController(orchestrator)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext
                {
                    User = principal
                }
            }
        };
    }
}
