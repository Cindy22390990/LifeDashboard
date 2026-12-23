using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Models.DTOs;

public class FixedCommitmentDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal MonthlyAmount { get; set; }
    public CommitmentType CommitmentType { get; set; }
    public DateOnly StartMonth { get; set; }
    public DateOnly? EndMonth { get; set; }
    public int? DueDay { get; set; }
    public Guid? AccountId { get; set; }
}

public class PayFixedCommitmentDto
{
    [Required]
    public DateOnly? PaymentDate { get; set; }
}

public class FixedCommitmentSummaryDto
{
    public string Month { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public int PaidCount { get; set; }
    public decimal PendingAmount { get; set; }
    public int PendingCount { get; set; }
    public IReadOnlyList<FixedCommitmentSummaryItemDto> Items { get; set; } = [];
}

public class FixedCommitmentSummaryItemDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public int? DueDay { get; set; }
    public bool IsPaid { get; set; }
}

public class CreateFixedCommitmentDto : IValidatableObject
{
    [Required]
    public string Name { get; set; } = string.Empty;

    public decimal MonthlyAmount { get; set; }

    [EnumDataType(typeof(CommitmentType))]
    public CommitmentType CommitmentType { get; set; }
    public DateOnly StartMonth { get; set; }
    public DateOnly? EndMonth { get; set; }

    [Range(1, 31)]
    public int? DueDay { get; set; }

    public Guid? AccountId { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (MonthlyAmount <= 0)
        {
            yield return new ValidationResult(
                "每月金額必須大於 0。",
                [nameof(MonthlyAmount)]);
        }

        if (StartMonth == default)
        {
            yield return new ValidationResult(
                "開始月份不可為空，且必須是有效月份的第一天。",
                [nameof(StartMonth)]);
        }
    }
}

public class UpdateFixedCommitmentDto : IValidatableObject
{
    private int? _dueDay;
    private Guid? _accountId;

    [Required]
    public string Name { get; set; } = string.Empty;

    public decimal MonthlyAmount { get; set; }

    [EnumDataType(typeof(CommitmentType))]
    public CommitmentType CommitmentType { get; set; }
    public DateOnly StartMonth { get; set; }
    public DateOnly? EndMonth { get; set; }

    [Range(1, 31)]
    public int? DueDay
    {
        get => _dueDay;
        set
        {
            _dueDay = value;
            DueDayWasSpecified = true;
        }
    }

    [JsonIgnore]
    public bool DueDayWasSpecified { get; private set; }

    public Guid? AccountId
    {
        get => _accountId;
        set
        {
            _accountId = value;
            AccountIdWasSpecified = true;
        }
    }

    [JsonIgnore]
    public bool AccountIdWasSpecified { get; private set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (MonthlyAmount <= 0)
        {
            yield return new ValidationResult(
                "每月金額必須大於 0。",
                [nameof(MonthlyAmount)]);
        }

        if (StartMonth == default)
        {
            yield return new ValidationResult(
                "開始月份不可為空，且必須是有效月份的第一天。",
                [nameof(StartMonth)]);
        }
    }
}
