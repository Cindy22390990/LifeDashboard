namespace LifeDashboard.Application.Models;

public sealed class ReportDateRange
{
    public ReportDateRange(
        DateOnly startDate,
        DateOnly? endDate,
        ReportRangeType rangeType)
    {
        StartDate = startDate;
        EndDate = endDate;
        RangeType = rangeType;
    }

    public DateOnly StartDate { get; }

    /// <summary>
    /// The exclusive end date, or null when the supported date range has no later date.
    /// </summary>
    public DateOnly? EndDate { get; }

    public ReportRangeType RangeType { get; }
}
