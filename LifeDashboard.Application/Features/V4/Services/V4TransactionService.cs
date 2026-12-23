using LifeDashboard.Application.Exceptions;
using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Features.V4.Interfaces;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;
using DomainTransactionType = LifeDashboard.Domain.Enums.TransactionType;

namespace LifeDashboard.Application.Features.V4.Services;

public sealed class V4TransactionService : IV4TransactionService
{
    private readonly IV4TransactionReader _reader;
    private readonly ITransactionDefaultResolver _defaultResolver;
    private readonly ITransactionService _transactionService;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IAccountRepository _accountRepository;

    public V4TransactionService(
        IV4TransactionReader reader,
        ITransactionDefaultResolver defaultResolver,
        ITransactionService transactionService,
        ICategoryRepository categoryRepository,
        IAccountRepository accountRepository)
    {
        _reader = reader;
        _defaultResolver = defaultResolver;
        _transactionService = transactionService;
        _categoryRepository = categoryRepository;
        _accountRepository = accountRepository;
    }

    public async Task<TransactionListResponseDto> GetTransactionsAsync(
        Guid userId,
        V4TransactionQuery query,
        CancellationToken cancellationToken)
    {
        var projection = await _reader.GetTransactionsAsync(
            userId,
            query,
            cancellationToken);

        var items = projection.Items
            .Select(item => new V4TransactionItemDto(
                item.Id,
                item.Note,
                item.Amount,
                item.TransactionType.ToString(),
                item.TransactionDate,
                item.AccountId,
                item.AccountName,
                item.CategoryId,
                item.CategoryName,
                item.ToAccountId,
                item.ToAccountName))
            .ToArray();

        return new TransactionListResponseDto(
            projection.TotalIncome,
            projection.TotalExpense,
            items);
    }

    public async Task<V4TransactionItemDto> QuickCreateAsync(
        Guid userId,
        QuickCreateTransactionRequest request,
        DateOnly businessDate,
        CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(typeof(LifeDashboard.Domain.Enums.TransactionType), request.TransactionType))
        {
            throw new ArgumentOutOfRangeException(
                nameof(request.TransactionType),
                "不支援的交易類型。");
        }

        var transactionType =
            (LifeDashboard.Domain.Enums.TransactionType)request.TransactionType;

        if (transactionType == LifeDashboard.Domain.Enums.TransactionType.Transfer)
        {
            throw new ArgumentException(
                "Quick Create 不支援轉帳交易。",
                nameof(request.TransactionType));
        }

        var createDto = await _defaultResolver.ResolveAsync(
            userId,
            request.Amount,
            request.Note,
            transactionType,
            businessDate,
            cancellationToken);

        var created = await _transactionService.CreateTransactionAsync(
            userId,
            createDto);

        return new V4TransactionItemDto(
            created.Id,
            created.Description,
            created.Amount,
            ((LifeDashboard.Domain.Enums.TransactionType)created.Type).ToString(),
            created.TransactionDate,
            created.AccountId,
            created.AccountName,
            created.CategoryEntityId,
            null);
    }

    public async Task<V4TransactionItemDto> CreateAsync(
        Guid userId,
        CreateV4TransactionRequest request,
        DateOnly utcToday,
        CancellationToken cancellationToken)
    {
        var transactionType = ValidateCreateRequest(request, utcToday);

        // 帳戶規則：已刪除與系統帳戶不可記帳。不限制 AccountType
        // （Cashflow、Saving、Investment 皆可）。
        await ValidateSourceAccountAsync(request.AccountId, userId);
        if (transactionType == DomainTransactionType.Transfer)
        {
            await ValidateTransferDestinationAsync(
                request.ToAccountId!.Value,
                userId);
        }

        // 商業邏輯（餘額、轉帳、分類存在性、並發）全部由既有 TransactionService 處理。
        var created = await _transactionService.CreateTransactionAsync(
            userId,
            new CreateTransactionDto
            {
                AccountId = request.AccountId,
                ToAccountId = transactionType == DomainTransactionType.Transfer
                    ? request.ToAccountId
                    : null,
                CategoryId = request.CategoryId,
                Amount = request.Amount,
                Type = (int)transactionType,
                Description = request.Note?.Trim() ?? string.Empty,
                TransactionDate = request.TransactionDate
            });

        // 分類已由 TransactionService 驗證存在且屬於該使用者；此處只取名稱供回應使用。
        string? categoryName = null;
        if (created.CategoryEntityId.HasValue)
        {
            var category = await _categoryRepository.GetByIdAsync(
                created.CategoryEntityId.Value,
                userId);
            categoryName = category?.Name;
        }

        return new V4TransactionItemDto(
            created.Id,
            created.Description,
            created.Amount,
            ((DomainTransactionType)created.Type).ToString(),
            created.TransactionDate,
            created.AccountId,
            created.AccountName,
            created.CategoryEntityId,
            categoryName,
            created.ToAccountId,
            created.ToAccountName);
    }

    public Task DeleteAsync(
        Guid userId,
        Guid id,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return _transactionService.DeleteTransactionAsync(userId, id);
    }

    /// <summary>
    /// 來源帳戶（所有交易類型）：不存在或已刪除 → 404；系統帳戶 → 400（AccountId）。
    /// </summary>
    private async Task ValidateSourceAccountAsync(Guid accountId, Guid userId)
    {
        var account = await _accountRepository.GetByIdAsync(accountId, userId);
        if (account is null || account.IsDeleted)
        {
            throw new AccountNotFoundException("找不到指定的帳戶。");
        }

        if (account.IsSystemAccount)
        {
            throw new ArgumentException(
                "系統帳戶不可用於記帳。",
                nameof(CreateV4TransactionRequest.AccountId));
        }
    }

    /// <summary>
    /// 轉入帳戶（僅轉帳）：不存在 → 400（沿用轉帳既有行為）；已刪除 → 404；
    /// 系統帳戶 → 400（ToAccountId）。
    /// </summary>
    private async Task ValidateTransferDestinationAsync(
        Guid accountId,
        Guid userId)
    {
        var account = await _accountRepository.GetByIdAsync(accountId, userId);
        if (account is null)
        {
            throw new ArgumentException(
                "找不到指定的轉入帳戶。",
                nameof(CreateV4TransactionRequest.ToAccountId));
        }

        if (account.IsDeleted)
        {
            throw new AccountNotFoundException("找不到指定的轉入帳戶。");
        }

        if (account.IsSystemAccount)
        {
            throw new ArgumentException(
                "系統帳戶不可用於記帳。",
                nameof(CreateV4TransactionRequest.ToAccountId));
        }
    }

    private static DomainTransactionType ValidateCreateRequest(
        CreateV4TransactionRequest request,
        DateOnly utcToday)
    {
        if (request.AccountId == Guid.Empty)
        {
            throw new ArgumentException(
                "AccountId 為必填。",
                nameof(request.AccountId));
        }

        if (request.Amount <= 0m)
        {
            throw new ArgumentOutOfRangeException(
                nameof(request.Amount),
                "交易金額必須大於 0。");
        }

        if (request.TransactionDate == default)
        {
            throw new ArgumentException(
                "TransactionDate 為必填。",
                nameof(request.TransactionDate));
        }

        // 使用者所在時區的「今天」最多比 UTC 日期早或晚一天（UTC-12 到 UTC+14），
        // 因此以 UTC 今天 +1 天為上限，避免 UTC+8 使用者在 00:00–08:00 無法記今天的帳。
        if (request.TransactionDate > utcToday.AddDays(1))
        {
            throw new ArgumentOutOfRangeException(
                nameof(request.TransactionDate),
                "交易日期不可為未來日期。");
        }

        var transactionType = ParseTransactionType(request.TransactionType);

        switch (transactionType)
        {
            case DomainTransactionType.Transfer:
                if (!request.ToAccountId.HasValue ||
                    request.ToAccountId.Value == Guid.Empty)
                {
                    throw new ArgumentException(
                        "轉帳必須指定轉入帳戶。",
                        nameof(request.ToAccountId));
                }

                if (request.ToAccountId.Value == request.AccountId)
                {
                    throw new ArgumentException(
                        "來源帳戶與轉入帳戶不可相同。",
                        nameof(request.ToAccountId));
                }

                if (request.CategoryId.HasValue)
                {
                    throw new ArgumentException(
                        "轉帳不可指定分類。",
                        nameof(request.CategoryId));
                }

                break;

            case DomainTransactionType.Expense:
                if (!request.CategoryId.HasValue ||
                    request.CategoryId.Value == Guid.Empty)
                {
                    throw new ArgumentException(
                        "支出必須指定分類。",
                        nameof(request.CategoryId));
                }

                break;
        }

        return transactionType;
    }

    private static DomainTransactionType ParseTransactionType(string? value)
    {
        var text = value?.Trim();

        // 與 GET /api/transactions 相同：接受名稱（忽略大小寫），不接受數字字串。
        if (string.IsNullOrEmpty(text) ||
            !Enum.TryParse<DomainTransactionType>(
                text,
                ignoreCase: true,
                out var parsed) ||
            !Enum.IsDefined(parsed) ||
            !string.Equals(
                parsed.ToString(),
                text,
                StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException(
                "不支援的交易類型。",
                nameof(CreateV4TransactionRequest.TransactionType));
        }

        return parsed;
    }
}
