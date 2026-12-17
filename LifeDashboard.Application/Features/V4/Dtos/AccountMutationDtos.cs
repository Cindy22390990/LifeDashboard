using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Application.Features.V4.Validation;

namespace LifeDashboard.Application.Features.V4.Dtos;

/// <summary>Request data for creating an account through the V4 API.</summary>
public sealed record CreateAccountRequestDto
{
    [Required]
    public string Name { get; init; } = string.Empty;

    public AccountType Type { get; init; }

    public decimal InitialBalance { get; init; }

    public bool AllowNegativeBalance { get; init; }

    [SupportedAccountIconKey]
    public string? IconKey { get; init; }
}

/// <summary>Request data for updating an account through the V4 API.</summary>
public sealed record UpdateAccountRequestDto
{
    [Required]
    public string Name { get; init; } = string.Empty;

    public AccountType Type { get; init; }

    public bool AllowNegativeBalance { get; init; }

    private string? _iconKey;

    [SupportedAccountIconKey]
    public string? IconKey
    {
        get => _iconKey;
        init
        {
            _iconKey = value;
            IconKeyWasProvided = true;
        }
    }

    [JsonIgnore]
    public bool IconKeyWasProvided { get; private set; }
}

/// <summary>Account data returned by V4 account mutation and detail endpoints.</summary>
public sealed record AccountMutationResponseDto(
    Guid Id,
    string Name,
    AccountType Type,
    decimal CurrentBalance,
    bool IsSystemAccount,
    bool AllowNegativeBalance,
    string? IconKey,
    bool IsDisabled);
