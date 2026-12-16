using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Features.V4.Interfaces;
using LifeDashboard.Application.Features.V4.Models;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Services.Interfaces;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Features.V4.Services;

public sealed class V4AccountsService : IV4AccountsService
{
    private readonly IV4AccountsReader _reader;
    private readonly IAccountService _accountService;

    public V4AccountsService(
        IV4AccountsReader reader,
        IAccountService accountService)
    {
        _reader = reader;
        _accountService = accountService;
    }

    public async Task<AccountsReadDto> GetAccountsAsync(
        Guid userId,
        CancellationToken cancellationToken,
        bool includeDisabled = false)
    {
        var projection = await _reader.GetAccountsAsync(
            userId,
            cancellationToken,
            includeDisabled);

        var items = projection.Items
            .Select(account => new AccountReadItemDto(
                account.Id,
                account.Name,
                account.AccountType switch
                {
                    AccountType.Cashflow => "Cashflow",
                    AccountType.Saving => "Saving",
                    AccountType.Investment => "Invest",
                    _ => "Unknown"
                },
                account.Balance,
                account.IsDisabled,
                account.IconKey))
            .ToArray();

        return new AccountsReadDto(projection.TotalAssets, items);
    }

    public async Task<AccountMutationResponseDto> GetAccountByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken)
    {
        var account = await _accountService.GetV4AccountByIdAsync(
            id,
            userId,
            cancellationToken);

        return ToMutationResponse(account);
    }

    public async Task<AccountMutationResponseDto> CreateAccountAsync(
        Guid userId,
        CreateAccountRequestDto request,
        CancellationToken cancellationToken)
    {
        var account = await _accountService.CreateV4AccountAsync(
            userId,
            new CreateAccountDto
            {
                Name = request.Name,
                Type = request.Type,
                InitialBalance = request.InitialBalance,
                AllowNegativeBalance = request.AllowNegativeBalance
            },
            request.IconKey,
            cancellationToken);

        return ToMutationResponse(account);
    }

    public Task UpdateAccountAsync(
        Guid id,
        Guid userId,
        UpdateAccountRequestDto request,
        CancellationToken cancellationToken)
    {
        return _accountService.UpdateV4AccountAsync(
            id,
            userId,
            new UpdateAccountDto
            {
                Name = request.Name,
                Type = request.Type,
                AllowNegativeBalance = request.AllowNegativeBalance
            },
            request.IconKey,
            request.IconKeyWasProvided,
            cancellationToken);
    }

    public Task DeleteAccountAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken)
    {
        return _accountService.SoftDeleteAccountAsync(
            id,
            userId,
            cancellationToken);
    }

    public Task RestoreAccountAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken)
    {
        return _accountService.RestoreAccountAsync(
            id,
            userId,
            cancellationToken);
    }

    private static AccountMutationResponseDto ToMutationResponse(V4AccountDetails account) =>
        new(
            account.Id,
            account.Name,
            account.Type,
            account.CurrentBalance,
            account.IsSystemAccount,
            account.AllowNegativeBalance,
            account.IconKey,
            account.IsDisabled);
}
