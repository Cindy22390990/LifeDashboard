using System.ComponentModel.DataAnnotations;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Models.DTOs;

public class CategoryDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public BucketType BucketType { get; set; }
    public bool SupportsExpense { get; set; }
    public bool SupportsIncome { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateCategoryDto : IValidatableObject
{
    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(10)]
    public string Icon { get; set; } = string.Empty;

    [EnumDataType(typeof(BucketType))]
    public BucketType BucketType { get; set; }

    public bool SupportsExpense { get; set; }
    public bool SupportsIncome { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (!SupportsExpense && !SupportsIncome)
        {
            yield return new ValidationResult(
                "分類至少須支援支出或收入其中一種類型。",
                new[] { nameof(SupportsExpense), nameof(SupportsIncome) });
        }
    }
}

public class UpdateCategoryDto : IValidatableObject
{
    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(10)]
    public string Icon { get; set; } = string.Empty;

    [EnumDataType(typeof(BucketType))]
    public BucketType BucketType { get; set; }

    public bool SupportsExpense { get; set; }
    public bool SupportsIncome { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (!SupportsExpense && !SupportsIncome)
        {
            yield return new ValidationResult(
                "分類至少須支援支出或收入其中一種類型。",
                new[] { nameof(SupportsExpense), nameof(SupportsIncome) });
        }
    }
}
