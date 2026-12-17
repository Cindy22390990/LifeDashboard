using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Features.V4.Models;

public sealed record V4AccountDetails(
    Guid Id,
    string Name,
    AccountType Type,
    decimal CurrentBalance,
    bool IsSystemAccount,
    bool AllowNegativeBalance,
    string? IconKey,
    bool IsDisabled);
