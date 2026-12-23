using LifeDashboard.Application.Models.DTOs;

namespace LifeDashboard.Application.Services.Interfaces;

public interface IFixedCommitmentService
{
    Task<IEnumerable<FixedCommitmentDto>> GetAllAsync(Guid userId);
    Task<FixedCommitmentSummaryDto> GetSummaryAsync(Guid userId, DateOnly month);
    Task<FixedCommitmentDto> CreateAsync(Guid userId, CreateFixedCommitmentDto dto);
    Task UpdateAsync(Guid id, Guid userId, UpdateFixedCommitmentDto dto);
    Task DeleteAsync(Guid id, Guid userId);
    Task MarkPaidAsync(Guid id, Guid userId, DateOnly paymentDate);
    Task UnmarkPaidAsync(Guid id, Guid userId, DateOnly month);
}
