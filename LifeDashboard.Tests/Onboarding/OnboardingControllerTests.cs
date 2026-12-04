using System.Net;
using System.Security.Claims;
using LifeDashboard.Api.Controllers;
using LifeDashboard.Application.Onboarding;
using LifeDashboard.Tests.Helpers;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Moq;

namespace LifeDashboard.Tests.Onboarding;

public sealed class OnboardingControllerTests
{
    [Fact]
    public async Task Initialize_pending_calls_orchestrator_and_returns_actual_status()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Status("Pending"));
        orchestrator
            .Setup(service => service.InitializeAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Status("Completed", catalogVersion: 1, initialized: true));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Initialize(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingStatusResponseDto>(ok.Value);
        Assert.Equal("Completed", response.Status);
        Assert.True(response.Initialized);
        orchestrator.Verify(
            service => service.InitializeAsync(userId, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Initialize_non_pending_returns_conflict_without_starting()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Status("InProgress", catalogVersion: 1));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Initialize(CancellationToken.None);

        var conflict = Assert.IsType<ConflictObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingStatusResponseDto>(conflict.Value);
        Assert.Equal("InProgress", response.Status);
        orchestrator.Verify(
            service => service.InitializeAsync(
                It.IsAny<Guid>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task Initialize_without_authentication_returns_unauthorized()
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

        using var response = await client.PostAsync(
            "/api/onboarding/initialize",
            content: null);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        orchestrator.Verify(
            service => service.GetStatusAsync(
                It.IsAny<Guid>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task Retry_retryable_failure_returns_actual_status()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Status("RetryableFailure", catalogVersion: 1, canRetry: true));
        orchestrator
            .Setup(service => service.RetryAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Status("Completed", catalogVersion: 1, initialized: true));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Retry(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingStatusResponseDto>(ok.Value);
        Assert.Equal("Completed", response.Status);
        orchestrator.Verify(
            service => service.RetryAsync(userId, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Retry_non_retryable_state_returns_conflict_without_retrying()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Status("InProgress", catalogVersion: 1));
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Retry(CancellationToken.None);

        var conflict = Assert.IsType<ConflictObjectResult>(result.Result);
        Assert.Equal("InProgress",
            Assert.IsType<OnboardingStatusResponseDto>(conflict.Value).Status);
        orchestrator.Verify(
            service => service.RetryAsync(
                It.IsAny<Guid>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task Retry_orchestrator_exception_is_rethrown()
    {
        var userId = Guid.NewGuid();
        var expected = new InvalidOperationException("retry failed");
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.GetStatusAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(Status("RetryableFailure", catalogVersion: 1, canRetry: true));
        orchestrator
            .Setup(service => service.RetryAsync(userId, It.IsAny<CancellationToken>()))
            .ThrowsAsync(expected);
        var controller = CreateController(orchestrator.Object, userId);

        var thrown = await Assert.ThrowsAsync<InvalidOperationException>(
            () => controller.Retry(CancellationToken.None));

        Assert.Same(expected, thrown);
    }

    [Fact]
    public async Task Retry_without_authentication_returns_unauthorized()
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

        using var response = await client.PostAsync("/api/onboarding/retry", content: null);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        orchestrator.Verify(
            service => service.GetStatusAsync(
                It.IsAny<Guid>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    private static OnboardingStatusDto Status(
        string status,
        int? catalogVersion = null,
        bool canRetry = false,
        bool initialized = false)
    {
        return new OnboardingStatusDto(status, catalogVersion, canRetry, initialized);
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
