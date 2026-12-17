using System.ComponentModel.DataAnnotations;
using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Features.V4.Validation;

[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field)]
public sealed class SupportedAccountIconKeyAttribute : ValidationAttribute
{
    public SupportedAccountIconKeyAttribute()
        : base("IconKey must be one of the supported account icon keys.")
    {
    }

    public override bool IsValid(object? value) =>
        value is null || value is string iconKey && AccountIconKeys.IsSupported(iconKey);
}
