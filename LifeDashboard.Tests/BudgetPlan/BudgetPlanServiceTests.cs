using LifeDashboard.Application.Interfaces;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services;
using LifeDashboard.Domain.Enums;
using Moq;
using BudgetPlanEntity = LifeDashboard.Domain.Entities.BudgetPlan;

namespace LifeDashboard.Tests.BudgetPlan;

public class BudgetPlanServiceTests
{
    [Fact]
    public async Task CreateBudgetPlanAsync_adds_plan_and_saves_through_unit_of_work()
    {
        var userId = Guid.NewGuid();
        var repository = new Mock<IBudgetPlanRepository>();
        BudgetPlanEntity? addedPlan = null;
        repository
            .Setup(repo => repo.AddAsync(
                It.IsAny<BudgetPlanEntity>(),
                It.IsAny<CancellationToken>()))
            .Callback<BudgetPlanEntity, CancellationToken>((plan, _) => addedPlan = plan)
            .Returns(Task.CompletedTask);
        var (service, unitOfWork) = CreateService(repository);

        var response = await service.CreateBudgetPlanAsync(
            userId,
            new CreateBudgetPlanRequest
            {
                StartDate = new DateOnly(2026, 12, 1),
                EndDate = new DateOnly(2026, 12, 31),
                BudgetLimit = 1000m
            },
            CancellationToken.None);

        Assert.NotNull(addedPlan);
        Assert.Equal(userId, addedPlan.UserId);
        Assert.Equal(BudgetPlanStatus.Draft, response.Status);
        Assert.Equal(addedPlan.Id, response.Id);
        Assert.Equal(1000m, response.BudgetLimit);
        repository.Verify(
            repo => repo.AddAsync(addedPlan, CancellationToken.None),
            Times.Once);
        repository.Verify(
            repo => repo.ExistsOverlapAsync(
                It.IsAny<Guid>(),
                It.IsAny<DateOnly>(),
                It.IsAny<DateOnly>(),
                It.IsAny<Guid?>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
        unitOfWork.Verify(work => work.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task CreateBudgetPlanAsync_rejects_invalid_date_range_before_writing()
    {
        var repository = new Mock<IBudgetPlanRepository>();
        var (service, unitOfWork) = CreateService(repository);

        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.CreateBudgetPlanAsync(
                Guid.NewGuid(),
                new CreateBudgetPlanRequest
                {
                    StartDate = new DateOnly(2026, 12, 31),
                    EndDate = new DateOnly(2026, 12, 1),
                    BudgetLimit = 100m
                },
                CancellationToken.None));

        repository.Verify(
            repo => repo.AddAsync(It.IsAny<BudgetPlanEntity>(), It.IsAny<CancellationToken>()),
            Times.Never);
        unitOfWork.Verify(work => work.SaveChangesAsync(), Times.Never);
    }

    [Fact]
    public async Task UpdateBudgetPlanAsync_updates_only_details_and_preserves_status()
    {
        var userId = Guid.NewGuid();
        var plan = CreatePlan(userId);
        var repository = new Mock<IBudgetPlanRepository>();
        repository
            .Setup(repo => repo.GetByIdAsync(plan.Id, userId, CancellationToken.None))
            .ReturnsAsync(plan);
        var (service, unitOfWork) = CreateService(repository);

        var response = await service.UpdateBudgetPlanAsync(
            plan.Id,
            userId,
            new UpdateBudgetPlanRequest
            {
                StartDate = new DateOnly(2027, 1, 1),
                EndDate = new DateOnly(2027, 1, 31),
                BudgetLimit = 2500m
            },
            CancellationToken.None);

        Assert.Equal(new DateOnly(2027, 1, 1), response.StartDate);
        Assert.Equal(new DateOnly(2027, 1, 31), response.EndDate);
        Assert.Equal(2500m, response.BudgetLimit);
        Assert.Equal(BudgetPlanStatus.Draft, response.Status);
        Assert.True(response.UpdatedAt >= plan.CreatedAt);
        unitOfWork.Verify(work => work.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task UpdateBudgetPlanAsync_throws_when_plan_is_not_owned_or_missing()
    {
        var repository = new Mock<IBudgetPlanRepository>();
        var (service, unitOfWork) = CreateService(repository);
        repository
            .Setup(repo => repo.GetByIdAsync(
                It.IsAny<Guid>(),
                It.IsAny<Guid>(),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync((BudgetPlanEntity?)null);

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            service.UpdateBudgetPlanAsync(
                Guid.NewGuid(),
                Guid.NewGuid(),
                new UpdateBudgetPlanRequest
                {
                    StartDate = new DateOnly(2027, 1, 1),
                    EndDate = new DateOnly(2027, 1, 31),
                    BudgetLimit = 100m
                },
                CancellationToken.None));

        unitOfWork.Verify(work => work.SaveChangesAsync(), Times.Never);
    }

    [Fact]
    public async Task DeleteBudgetPlanAsync_removes_owned_plan_and_saves()
    {
        var userId = Guid.NewGuid();
        var plan = CreatePlan(userId);
        var repository = new Mock<IBudgetPlanRepository>();
        repository
            .Setup(repo => repo.GetByIdAsync(plan.Id, userId, CancellationToken.None))
            .ReturnsAsync(plan);
        var (service, unitOfWork) = CreateService(repository);

        await service.DeleteBudgetPlanAsync(plan.Id, userId, CancellationToken.None);

        repository.Verify(repo => repo.Remove(plan), Times.Once);
        unitOfWork.Verify(work => work.SaveChangesAsync(), Times.Once);
    }

    [Fact]
    public async Task GetBudgetPlanByIdAsync_returns_owned_plan()
    {
        var userId = Guid.NewGuid();
        var plan = CreatePlan(userId);
        var repository = new Mock<IBudgetPlanRepository>();
        repository
            .Setup(repo => repo.GetByIdAsync(plan.Id, userId, CancellationToken.None))
            .ReturnsAsync(plan);
        var (service, _) = CreateService(repository);

        var response = await service.GetBudgetPlanByIdAsync(
            plan.Id,
            userId,
            CancellationToken.None);

        Assert.Equal(plan.Id, response.Id);
        Assert.Equal(userId, plan.UserId);
        Assert.Equal(plan.BudgetLimit, response.BudgetLimit);
    }

    [Fact]
    public async Task GetBudgetPlansAsync_maps_user_owned_collection()
    {
        var userId = Guid.NewGuid();
        var plans = new[]
        {
            CreatePlan(userId),
            CreatePlan(userId)
        };
        var repository = new Mock<IBudgetPlanRepository>();
        repository
            .Setup(repo => repo.GetAllByUserAsync(userId, CancellationToken.None))
            .ReturnsAsync(plans);
        var (service, _) = CreateService(repository);

        var responses = await service.GetBudgetPlansAsync(userId, CancellationToken.None);

        Assert.Equal(2, responses.Count);
        Assert.Equal(plans.Select(plan => plan.Id), responses.Select(dto => dto.Id));
        repository.Verify(
            repo => repo.GetAllByUserAsync(userId, CancellationToken.None),
            Times.Once);
    }

    private static (BudgetPlanService Service, Mock<IUnitOfWork> UnitOfWork) CreateService(
        Mock<IBudgetPlanRepository> repository)
    {
        var unitOfWork = new Mock<IUnitOfWork>();
        unitOfWork
            .Setup(work => work.SaveChangesAsync())
            .Returns(Task.CompletedTask);

        return (new BudgetPlanService(repository.Object, unitOfWork.Object), unitOfWork);
    }

    private static BudgetPlanEntity CreatePlan(Guid userId)
    {
        return new BudgetPlanEntity(
            userId,
            new DateOnly(2026, 12, 1),
            new DateOnly(2026, 12, 31),
            1000m);
    }

}
