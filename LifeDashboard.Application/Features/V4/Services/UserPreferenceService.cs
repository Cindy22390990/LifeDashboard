using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Features.V4.Services;

public sealed class UserPreferenceService : IUserPreferenceService
{
    private readonly IUserPreferenceRepository _preferenceRepository;
    private readonly UserPreferenceValidator _validator;

    public UserPreferenceService(
        IUserPreferenceRepository preferenceRepository,
        UserPreferenceValidator validator)
    {
        _preferenceRepository = preferenceRepository;
        _validator = validator;
    }

    public async Task<UserPreferenceReadDto> GetAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var preference = await _preferenceRepository.GetByUserIdAsync(
            userId,
            cancellationToken);

        return new UserPreferenceReadDto(
            preference?.DefaultExpenseAccountId,
            preference?.DefaultCategoryId);
    }

    public async Task SaveAsync(
        Guid userId,
        Guid? defaultExpenseAccountId,
        Guid? defaultCategoryId,
        CancellationToken cancellationToken)
    {
        await _validator.ValidateAsync(
            userId,
            defaultExpenseAccountId,
            defaultCategoryId,
            cancellationToken);

        var preference = await _preferenceRepository.GetByUserIdAsync(
            userId,
            cancellationToken);

        if (preference is null)
        {
            preference = new UserPreference(
                userId,
                defaultExpenseAccountId,
                defaultCategoryId);
        }
        else
        {
            preference.Update(
                defaultExpenseAccountId,
                defaultCategoryId);
        }

        await _preferenceRepository.SaveAsync(
            preference,
            cancellationToken);
    }

    public async Task<UserPreferenceReadDto> SetDefaultExpenseAccountAsync(
        Guid userId,
        Guid? defaultExpenseAccountId,
        CancellationToken cancellationToken)
    {
        await _validator.ValidateDefaultExpenseAccountAsync(
            userId,
            defaultExpenseAccountId,
            cancellationToken);

        var preference = await _preferenceRepository.GetByUserIdAsync(
            userId,
            cancellationToken);
        var updatedPreference = new UserPreference(
            userId,
            defaultExpenseAccountId,
            preference?.DefaultCategoryId);

        await _preferenceRepository.SaveAsync(
            updatedPreference,
            cancellationToken);

        return new UserPreferenceReadDto(
            defaultExpenseAccountId,
            updatedPreference.DefaultCategoryId);
    }

    public async Task<UserPreferenceReadDto> SetDefaultExpenseCategoryAsync(
        Guid userId,
        Guid? defaultExpenseCategoryId,
        CancellationToken cancellationToken)
    {
        await _validator.ValidateDefaultExpenseCategoryAsync(
            userId,
            defaultExpenseCategoryId);

        var preference = await _preferenceRepository.GetByUserIdAsync(
            userId,
            cancellationToken);

        await _preferenceRepository.SaveAsync(
            new UserPreference(
                userId,
                preference?.DefaultExpenseAccountId,
                defaultExpenseCategoryId),
            cancellationToken);

        return new UserPreferenceReadDto(
            preference?.DefaultExpenseAccountId,
            defaultExpenseCategoryId);
    }

    public async Task ClearDefaultExpenseAccountIfMatchesAsync(
        Guid userId,
        Guid accountId,
        CancellationToken cancellationToken)
    {
        var preference = await _preferenceRepository.GetByUserIdAsync(
            userId,
            cancellationToken);

        if (preference?.DefaultExpenseAccountId != accountId)
        {
            return;
        }

        await _preferenceRepository.SaveAsync(
            new UserPreference(
                userId,
                defaultExpenseAccountId: null,
                defaultCategoryId: preference.DefaultCategoryId),
            cancellationToken);
    }
}
