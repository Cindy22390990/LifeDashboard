using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Claims;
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

namespace LifeDashboard.Tests.Onboarding;

public sealed class OnboardingControllerTests
{
    [Fact]
    public async Task Retry_authenticated_calls_orchestrator_once()
    {
        var userId = Guid.NewGuid();
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.EnsureInitializedAsync(userId))
            .Returns(Task.CompletedTask);
        var controller = CreateController(orchestrator.Object, userId);

        var result = await controller.Retry(CancellationToken.None);

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<OnboardingRetryResponseDto>(ok.Value);
        Assert.True(response.Success);
        Assert.Equal("Completed", response.InitializationStatus);
        orchestrator.Verify(
            service => service.EnsureInitializedAsync(userId),
            Times.Once);
    }

    [Fact]
    public async Task Retry_orchestrator_exception_is_rethrown()
    {
        var userId = Guid.NewGuid();
        var expected = new InvalidOperationException("retry failed");
        var orchestrator = new Mock<IOnboardingOrchestrator>();
        orchestrator
            .Setup(service => service.EnsureInitializedAsync(userId))
            .ThrowsAsync(expected);
        var controller = CreateController(orchestrator.Object, userId);

        var thrown = await Assert.ThrowsAsync<InvalidOperationException>(
            () => controller.Retry(CancellationToken.None));

        Assert.Same(expected, thrown);
        orchestrator.Verify(
            service => service.EnsureInitializedAsync(userId),
            Times.Once);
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

        using var response = await client.PostAsync(
            "/api/onboarding/retry",
            content: null);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        orchestrator.Verify(
            service => service.EnsureInitializedAsync(It.IsAny<Guid>()),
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
