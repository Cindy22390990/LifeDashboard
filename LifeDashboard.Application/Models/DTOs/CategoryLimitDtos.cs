using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Models.DTOs;

public sealed record CategoryLimitsReadDto(
    DateOnly PeriodStartDate,
    DateOnly PeriodEndDate,
    IReadOnlyList<CategoryLimitItemDto> Items);

/// <summary>Limit 為 null 代表未設個別上限。</summary>
public sealed record CategoryLimitItemDto(
    Guid CategoryId,
    string Name,
    string Icon,
    BucketType BucketType,
    decimal? Limit,
    decimal Spent);

public sealed record UpdateCategoryLimitsDto
{
    public IReadOnlyList<UpdateCategoryLimitItemDto> Items { get; init; } = [];
}

public sealed record UpdateCategoryLimitItemDto(Guid CategoryId, decimal? Limit);
