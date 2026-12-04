using LifeDashboard.Application.Interfaces;
using LifeDashboard.Application.Interfaces.Security;
using LifeDashboard.Application.Models.DTOs.Auth;
using LifeDashboard.Application.Registration;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Infrastructure.Repositories;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace LifeDashboard.Tests.Registration;

public sealed class RegisterUserWorkflowTests
{
    [Fact]
    public async Task RegisterAsync_saves_user_and_pending_onboarding_in_one_transaction()
    {
        var userRepository = new Mock<IUserRepository>();
        userRepository
            .Setup(repository => repository.GetByUsernameAsync("new-user"))
            .ReturnsAsync((User?)null);
        User? savedUser = null;
        userRepository
            .Setup(repository => repository.AddAsync(It.IsAny<User>()))
            .Callback<User>(user => savedUser = user)
            .Returns(Task.CompletedTask);

        UserOnboarding? savedOnboarding = null;
        var onboardingRepository = new Mock<IUserOnboardingRepository>();
        onboardingRepository
            .Setup(repository => repository.SaveAsync(
                It.IsAny<UserOnboarding>(),
                CancellationToken.None))
            .Callback<UserOnboarding, CancellationToken>(
                (onboarding, _) => savedOnboarding = onboarding)
            .Returns(Task.CompletedTask);

        var unitOfWork = new Mock<IUnitOfWork>();
        unitOfWork.Setup(work => work.BeginTransactionAsync()).Returns(Task.CompletedTask);
        unitOfWork.Setup(work => work.CommitAsync()).Returns(Task.CompletedTask);
        var passwordHasher = new Mock<IPasswordHasher>();
        passwordHasher.Setup(hasher => hasher.Hash("password")).Returns("hashed-password");
        var workflow = new RegisterUserWorkflow(
            userRepository.Object,
            onboardingRepository.Object,
            unitOfWork.Object,
            passwordHasher.Object);

        await workflow.RegisterAsync(new RegisterRequest
        {
            Username = "new-user",
            Password = "password"
        });

        Assert.NotNull(savedUser);
        Assert.NotNull(savedOnboarding);
        Assert.Equal(savedUser.Id, savedOnboarding.UserId);
        Assert.Equal(CategoryInitializationStatus.Pending, savedOnboarding.CategoryInitializationStatus);
        Assert.Equal("hashed-password", savedUser.PasswordHash);
        unitOfWork.Verify(work => work.BeginTransactionAsync(), Times.Once);
        unitOfWork.Verify(work => work.CommitAsync(), Times.Once);
        unitOfWork.Verify(work => work.RollbackAsync(), Times.Never);
    }

    [Fact]
    public async Task RegisterAsync_rolls_back_when_onboarding_save_fails()
    {
        var userRepository = new Mock<IUserRepository>();
        userRepository
            .Setup(repository => repository.GetByUsernameAsync("new-user"))
            .ReturnsAsync((User?)null);
        userRepository
            .Setup(repository => repository.AddAsync(It.IsAny<User>()))
            .Returns(Task.CompletedTask);

        var onboardingRepository = new Mock<IUserOnboardingRepository>();
        onboardingRepository
            .Setup(repository => repository.SaveAsync(
                It.IsAny<UserOnboarding>(),
                CancellationToken.None))
            .ThrowsAsync(new InvalidOperationException("onboarding save failed"));

        var unitOfWork = new Mock<IUnitOfWork>();
        unitOfWork.Setup(work => work.BeginTransactionAsync()).Returns(Task.CompletedTask);
        unitOfWork.Setup(work => work.RollbackAsync()).Returns(Task.CompletedTask);
        var passwordHasher = new Mock<IPasswordHasher>();
        passwordHasher.Setup(hasher => hasher.Hash(It.IsAny<string>())).Returns("hash");
        var workflow = new RegisterUserWorkflow(
            userRepository.Object,
            onboardingRepository.Object,
            unitOfWork.Object,
            passwordHasher.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => workflow.RegisterAsync(new RegisterRequest
            {
                Username = "new-user",
                Password = "password"
            }));

        unitOfWork.Verify(work => work.RollbackAsync(), Times.Once);
        unitOfWork.Verify(work => work.CommitAsync(), Times.Never);
    }

    [Fact]
    public async Task RegisterAsync_database_rollback_removes_user_when_onboarding_save_fails()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var onboardingRepository = new Mock<IUserOnboardingRepository>();
        onboardingRepository
            .Setup(repository => repository.SaveAsync(
                It.IsAny<UserOnboarding>(),
                It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("onboarding save failed"));
        var passwordHasher = new Mock<IPasswordHasher>();
        passwordHasher.Setup(hasher => hasher.Hash(It.IsAny<string>())).Returns("hash");
        var workflow = new RegisterUserWorkflow(
            new UserRepository(context),
            onboardingRepository.Object,
            new UnitOfWork(context),
            passwordHasher.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => workflow.RegisterAsync(new RegisterRequest
            {
                Username = "new-user",
                Password = "password"
            }));

        Assert.False(await context.Users.AnyAsync(user => user.Username == "new-user"));
    }

    [Fact]
    public async Task RegisterAsync_persists_user_and_pending_onboarding_with_real_repositories()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<LifeDashboardDbContext>()
            .UseSqlite(connection)
            .Options;
        await using var context = new LifeDashboardDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var passwordHasher = new Mock<IPasswordHasher>();
        passwordHasher.Setup(hasher => hasher.Hash("password")).Returns("hashed-password");
        var workflow = new RegisterUserWorkflow(
            new UserRepository(context),
            new UserOnboardingRepository(context),
            new UnitOfWork(context),
            passwordHasher.Object);

        await workflow.RegisterAsync(new RegisterRequest
        {
            Username = "new-user",
            Password = "password"
        });

        var user = await context.Users.SingleAsync(item => item.Username == "new-user");
        var onboarding = await context.UserOnboardings.SingleAsync(
            item => item.UserId == user.Id);
        Assert.Equal("hashed-password", user.PasswordHash);
        Assert.Equal(
            CategoryInitializationStatus.Pending,
            onboarding.CategoryInitializationStatus);
        Assert.Null(onboarding.CategoryCatalogVersion);
        Assert.Empty(await context.Categories.Where(item => item.UserId == user.Id).ToListAsync());
    }

    [Fact]
    public async Task RegisterAsync_duplicate_username_does_not_start_transaction()
    {
        var userRepository = new Mock<IUserRepository>();
        userRepository
            .Setup(repository => repository.GetByUsernameAsync("existing-user"))
            .ReturnsAsync(new User("existing-user", "hash"));
        var onboardingRepository = new Mock<IUserOnboardingRepository>();
        var unitOfWork = new Mock<IUnitOfWork>();
        var passwordHasher = new Mock<IPasswordHasher>();
        var workflow = new RegisterUserWorkflow(
            userRepository.Object,
            onboardingRepository.Object,
            unitOfWork.Object,
            passwordHasher.Object);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => workflow.RegisterAsync(new RegisterRequest
            {
                Username = "existing-user",
                Password = "password"
            }));

        unitOfWork.Verify(work => work.BeginTransactionAsync(), Times.Never);
        userRepository.Verify(repository => repository.AddAsync(It.IsAny<User>()), Times.Never);
        onboardingRepository.Verify(
            repository => repository.SaveAsync(
                It.IsAny<UserOnboarding>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
        passwordHasher.Verify(hasher => hasher.Hash(It.IsAny<string>()), Times.Never);
    }
}
