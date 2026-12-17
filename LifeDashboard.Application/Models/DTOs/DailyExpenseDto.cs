namespace LifeDashboard.Application.Models.DTOs;

public class DailyExpenseDto
{
    public DateOnly Date { get; set; }
    public decimal Amount { get; set; }
}
