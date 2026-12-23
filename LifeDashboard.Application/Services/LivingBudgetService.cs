using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Domain.ValueObjects;

namespace LifeDashboard.Application.Services;

public sealed class LivingBudgetService : ILivingBudgetService
{
    // 尚無系統設定的使用者採用與設定頁相同的預設值。
    private const int DefaultPayday = 5;

    private readonly ISettingRepository _settingRepository;
    private readonly IBudgetRadarQueryRepository _budgetRadarQueryRepository;
    private readonly IFixedCommitmentRepository _fixedCommitmentRepository;

    public LivingBudgetService(
        ISettingRepository settingRepository,
        IBudgetRadarQueryRepository budgetRadarQueryRepository,
        IFixedCommitmentRepository fixedCommitmentRepository)
    {
        _settingRepository = settingRepository;
        _budgetRadarQueryRepository = budgetRadarQueryRepository;
        _fixedCommitmentRepository = fixedCommitmentRepository;
    }

    public async Task<LivingBudgetReadDto> GetAsync(
        Guid userId,
        DateOnly currentDate,
        DateOnly periodDate)
    {
        var setting = await _settingRepository.GetByUserIdAsync(userId);
        var payday = setting?.Payday ?? DefaultPayday;
        var period = BudgetRadarService.GetBudgetPeriod(periodDate, payday);
        var isCurrent = currentDate >= period.StartDate && currentDate <= period.EndDate;
        var isEnabled = setting?.ExpectedMonthlyIncome is not null
            && setting.LivingBudgetLimit is not null;

        var commitments = await _fixedCommitmentRepository.GetActiveForPayrollPeriodAsync(
            userId,
            period.PayrollPeriodMonth);
        var summary = await _budgetRadarQueryRepository.GetExpenseSummaryAsync(
            userId,
            period.StartDate,
            period.EndDate,
            currentDate);
        var spent = await _budgetRadarQueryRepository.GetLivingBudgetExpenseAsync(
            userId,
            period.StartDate,
            period.EndDate);

        int? remainingDays = null;
        decimal? todaySuggested = null;
        decimal? todaySpent = null;
        if (isEnabled && isCurrent)
        {
            todaySpent = await _budgetRadarQueryRepository.GetLivingBudgetExpenseAsync(
                userId,
                currentDate,
                currentDate);
            remainingDays = period.EndDate.DayNumber - currentDate.DayNumber + 1;

            // 以今天開始前的餘額平均分配，今日花費才不會被扣兩次。
            var remainingBeforeToday =
                setting!.LivingBudgetLimit!.Value - spent + todaySpent.Value;
            todaySuggested = Math.Max(0m, decimal.Round(
                remainingBeforeToday / remainingDays.Value,
                2,
                MidpointRounding.ToZero));
        }

        return new LivingBudgetReadDto(
            isEnabled,
            payday,
            period.StartDate,
            period.EndDate,
            isCurrent,
            isEnabled ? setting!.ExpectedMonthlyIncome : null,
            isEnabled ? setting!.LivingBudgetLimit : null,
            commitments.Sum(commitment => commitment.MonthlyAmount),
            spent,
            summary.UncategorizedExpenseCount,
            summary.UncategorizedExpenseTotal,
            remainingDays,
            todaySuggested,
            todaySpent);
    }

    public async Task EnableAsync(Guid userId, EnableLivingBudgetDto dto)
    {
        var setting = await _settingRepository.GetByUserIdAsync(userId);
        if (setting is null)
        {
            setting = new SystemSetting(
                userId,
                "我",
                dto.Payday,
                new AllocationRatio(50, 20, 20, 10));
            setting.EnableLivingBudget(dto.ExpectedIncome, dto.LivingLimit);
            await _settingRepository.AddAsync(setting);
            return;
        }

        setting.EnableLivingBudget(dto.ExpectedIncome, dto.LivingLimit);
        setting.ChangePayday(dto.Payday);
        await _settingRepository.UpdateAsync(setting);
    }

    public async Task DisableAsync(Guid userId)
    {
        var setting = await _settingRepository.GetByUserIdAsync(userId);
        if (setting is null)
        {
            return;
        }

        setting.DisableLivingBudget();
        await _settingRepository.UpdateAsync(setting);
    }
}
