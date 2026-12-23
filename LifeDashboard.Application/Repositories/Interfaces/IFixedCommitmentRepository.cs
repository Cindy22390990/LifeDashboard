using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Repositories.Interfaces;

public interface IFixedCommitmentRepository
{
    Task<IEnumerable<FixedCommitment>> GetAllAsync(Guid userId);
    Task<IEnumerable<FixedCommitment>> GetActiveForPayrollPeriodAsync(
        Guid userId,
        DateOnly payrollPeriodMonth);
    Task<FixedCommitment?> GetByIdAsync(Guid id, Guid userId);
    /// <summary>取得指定月份未刪除的繳納交易。</summary>
    Task<IReadOnlyList<Transaction>> GetPaymentsAsync(Guid userId, DateOnly month);
    Task AddAsync(FixedCommitment fixedCommitment);
    Task RemoveAsync(FixedCommitment fixedCommitment);
    Task SaveChangesAsync();
}
