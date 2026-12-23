using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;
using LifeDashboard.Domain.Entities;
using System.Globalization;

namespace LifeDashboard.Application.Services;

public class FixedCommitmentService : IFixedCommitmentService
{
    private readonly IFixedCommitmentRepository _fixedCommitmentRepository;

    private readonly IAccountRepository _accountRepository;
    private readonly ITransactionService _transactionService;

    public FixedCommitmentService(
        IFixedCommitmentRepository fixedCommitmentRepository,
        IAccountRepository accountRepository,
        ITransactionService transactionService)
    {
        _fixedCommitmentRepository = fixedCommitmentRepository;
        _accountRepository = accountRepository;
        _transactionService = transactionService;
    }

    public async Task<IEnumerable<FixedCommitmentDto>> GetAllAsync(Guid userId)
    {
        var commitments = await _fixedCommitmentRepository.GetAllAsync(userId);
        return commitments.Select(ToDto);
    }

    public async Task<FixedCommitmentSummaryDto> GetSummaryAsync(
        Guid userId,
        DateOnly month)
    {
        var commitments = await _fixedCommitmentRepository.GetActiveForPayrollPeriodAsync(
            userId,
            month);
        var payments = (await _fixedCommitmentRepository.GetPaymentsAsync(userId, month))
            .ToDictionary(
                payment => payment.FixedCommitmentId!.Value,
                payment => payment.Amount);
        var items = commitments
            .Select(commitment => new FixedCommitmentSummaryItemDto
            {
                Id = commitment.Id,
                Name = commitment.Name,
                // 已繳納者以實際扣款金額為準。
                Amount = payments.TryGetValue(commitment.Id, out var paidAmount)
                    ? paidAmount
                    : commitment.MonthlyAmount,
                DueDay = commitment.DueDay,
                IsPaid = payments.ContainsKey(commitment.Id)
            })
            .ToArray();

        return new FixedCommitmentSummaryDto
        {
            Month = month.ToString("yyyy-MM", CultureInfo.InvariantCulture),
            TotalAmount = items.Sum(item => item.Amount),
            PaidAmount = items.Where(item => item.IsPaid).Sum(item => item.Amount),
            PaidCount = items.Count(item => item.IsPaid),
            PendingAmount = items.Where(item => !item.IsPaid).Sum(item => item.Amount),
            PendingCount = items.Count(item => !item.IsPaid),
            Items = items
        };
    }

    public async Task<FixedCommitmentDto> CreateAsync(
        Guid userId,
        CreateFixedCommitmentDto dto)
    {
        var commitment = new FixedCommitment(
            userId,
            dto.Name,
            dto.MonthlyAmount,
            dto.CommitmentType,
            dto.StartMonth,
            dto.EndMonth,
            dto.DueDay);
        await EnsureAccountAvailableAsync(dto.AccountId, userId);
        commitment.SetAccount(dto.AccountId);

        await _fixedCommitmentRepository.AddAsync(commitment);
        await _fixedCommitmentRepository.SaveChangesAsync();
        return ToDto(commitment);
    }

    public async Task UpdateAsync(
        Guid id,
        Guid userId,
        UpdateFixedCommitmentDto dto)
    {
        var commitment = await GetOwnedCommitmentAsync(id, userId);
        commitment.UpdateDetails(
            dto.Name,
            dto.MonthlyAmount,
            dto.CommitmentType,
            dto.StartMonth,
            dto.EndMonth,
            dto.DueDayWasSpecified ? dto.DueDay : commitment.DueDay);

        if (dto.AccountIdWasSpecified && dto.AccountId != commitment.AccountId)
        {
            await EnsureAccountAvailableAsync(dto.AccountId, userId);
            commitment.SetAccount(dto.AccountId);
        }

        await _fixedCommitmentRepository.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id, Guid userId)
    {
        var commitment = await GetOwnedCommitmentAsync(id, userId);
        await _fixedCommitmentRepository.RemoveAsync(commitment);
        await _fixedCommitmentRepository.SaveChangesAsync();
    }

    public async Task MarkPaidAsync(Guid id, Guid userId, DateOnly paymentDate)
    {
        var commitment = await GetOwnedCommitmentAsync(id, userId);
        var month = new DateOnly(paymentDate.Year, paymentDate.Month, 1);
        if (!commitment.IsActiveIn(month))
        {
            throw new ArgumentException("此固定支出在該月份未生效。");
        }

        if (!commitment.AccountId.HasValue)
        {
            throw new ArgumentException("請先設定扣款帳戶。");
        }

        await EnsureAccountAvailableAsync(commitment.AccountId, userId);

        if (await FindPaymentAsync(id, userId, month) is not null)
        {
            throw new InvalidOperationException("此固定支出本月已繳納。");
        }

        await _transactionService.CreateFixedCommitmentPaymentAsync(
            userId,
            commitment,
            paymentDate);
    }

    public async Task UnmarkPaidAsync(Guid id, Guid userId, DateOnly month)
    {
        await GetOwnedCommitmentAsync(id, userId);
        var payment = await FindPaymentAsync(id, userId, month)
            ?? throw new KeyNotFoundException("找不到該月份的繳納紀錄。");

        await _transactionService.DeleteTransactionAsync(userId, payment.Id);
    }

    private async Task<Transaction?> FindPaymentAsync(Guid id, Guid userId, DateOnly month)
    {
        var payments = await _fixedCommitmentRepository.GetPaymentsAsync(userId, month);
        return payments.FirstOrDefault(payment => payment.FixedCommitmentId == id);
    }

    private async Task EnsureAccountAvailableAsync(Guid? accountId, Guid userId)
    {
        if (!accountId.HasValue)
        {
            return;
        }

        var account = await _accountRepository.GetByIdAsync(accountId.Value, userId);
        if (account is null || account.IsDeleted)
        {
            throw new ArgumentException("找不到指定的扣款帳戶，請重新選擇。");
        }
    }

    private async Task<FixedCommitment> GetOwnedCommitmentAsync(Guid id, Guid userId)
    {
        return await _fixedCommitmentRepository.GetByIdAsync(id, userId)
            ?? throw new KeyNotFoundException("找不到指定的固定責任。");
    }

    private static FixedCommitmentDto ToDto(FixedCommitment commitment)
    {
        return new FixedCommitmentDto
        {
            Id = commitment.Id,
            Name = commitment.Name,
            MonthlyAmount = commitment.MonthlyAmount,
            CommitmentType = commitment.CommitmentType,
            StartMonth = commitment.StartMonth,
            EndMonth = commitment.EndMonth,
            DueDay = commitment.DueDay,
            AccountId = commitment.AccountId
        };
    }
}
