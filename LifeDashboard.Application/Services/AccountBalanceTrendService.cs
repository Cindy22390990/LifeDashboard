using LifeDashboard.Application.Models;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;
using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Application.Services;

public sealed class AccountBalanceTrendService : IAccountBalanceTrendService
{
    private readonly IAccountBalanceTrendRepository _repository;

    public AccountBalanceTrendService(IAccountBalanceTrendRepository repository)
    {
        _repository = repository;
    }

    public async Task<AccountBalanceTrendDto> GetAccountBalanceTrendAsync(
        Guid userId,
        ReportRangeType rangeType,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        var range = ReportService.CreateDateRange(rangeType, date);
        var data = await _repository.GetReadDataAsync(userId, cancellationToken);
        var pointDates = CreatePointDates(range);
        var points = pointDates
            .Select(pointDate => new AccountBalanceTrendPointDto(
                pointDate,
                CalculateTotalBalance(data, pointDate)))
            .ToArray();

        return new AccountBalanceTrendDto(
            rangeType,
            range.StartDate,
            range.EndDate,
            points);
    }

    private static IReadOnlyList<DateOnly> CreatePointDates(ReportDateRange range)
    {
        var dates = new List<DateOnly>();

        switch (range.RangeType)
        {
            case ReportRangeType.Week:
                AddDailyPoints(dates, range.StartDate, range.EndDate);
                break;
            case ReportRangeType.Month:
                AddDailyPoints(dates, range.StartDate, range.EndDate);
                break;
            case ReportRangeType.HalfYear:
                AddMonthEndPoints(dates, range.StartDate, range.EndDate);
                break;
            case ReportRangeType.Year:
                AddMonthEndPoints(dates, range.StartDate, range.EndDate);
                break;
            default:
                throw new ArgumentOutOfRangeException(
                    nameof(range),
                    "Unsupported account balance trend range.");
        }

        return dates;
    }

    private static void AddDailyPoints(
        List<DateOnly> dates,
        DateOnly startDate,
        DateOnly? endDateExclusive)
    {
        if (!endDateExclusive.HasValue)
        {
            dates.Add(startDate);
            return;
        }

        var date = startDate;
        while (date < endDateExclusive.Value)
        {
            dates.Add(date);
            date = date.AddDays(1);
        }
    }

    private static void AddMonthEndPoints(
        List<DateOnly> dates,
        DateOnly startDate,
        DateOnly? endDateExclusive)
    {
        if (!endDateExclusive.HasValue)
        {
            dates.Add(new DateOnly(startDate.Year, startDate.Month, 1).AddMonths(1).AddDays(-1));
            return;
        }

        var monthStart = new DateOnly(startDate.Year, startDate.Month, 1);
        while (monthStart < endDateExclusive.Value)
        {
            dates.Add(monthStart.AddMonths(1).AddDays(-1));
            monthStart = monthStart.AddMonths(1);
        }
    }

    private static decimal CalculateTotalBalance(
        AccountBalanceTrendReadData data,
        DateOnly pointDate)
    {
        decimal totalBalance = 0m;

        foreach (var account in data.Accounts)
        {
            var balance = account.CurrentBalance;

            foreach (var transaction in data.Transactions
                         .Where(transaction => transaction.TransactionDate > pointDate))
            {
                switch (transaction.Type)
                {
                    case TransactionType.Income:
                        if (transaction.AccountId == account.Id)
                        {
                            balance -= transaction.Amount;
                        }
                        break;
                    case TransactionType.Expense:
                        if (transaction.AccountId == account.Id)
                        {
                            balance += transaction.Amount;
                        }
                        break;
                    case TransactionType.Transfer:
                        if (transaction.AccountId == account.Id)
                        {
                            balance += transaction.Amount;
                        }
                        if (transaction.ToAccountId == account.Id)
                        {
                            balance -= transaction.Amount;
                        }
                        break;
                }
            }

            totalBalance += balance;
        }

        return totalBalance;
    }
}
