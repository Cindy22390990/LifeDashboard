using LifeDashboard.Domain.Enums;

namespace LifeDashboard.Domain.Entities;

public class Transaction
{
    public Guid Id { get; private set; }

    // 所屬使用者
    public Guid UserId { get; private set; }


    // 使用者導覽
    public User User { get; set; } = null!;

    public Transaction(
            Guid userId,
            Guid accountId,
            decimal amount,
            TransactionType type,
            string note,
            DateOnly transactionDate,
            Guid? toAccountId = null)
        {
            Id = Guid.NewGuid();

            UserId = userId;

            AccountId = accountId;

            Amount = amount;

            Type = type;

            Note = note;

            TransactionDate = transactionDate;

            ToAccountId = toAccountId;

            CreatedAtUtc = DateTime.UtcNow;

            UpdatedAtUtc = DateTime.UtcNow;
        }
    private Transaction()
    {
    }


    // 交易類型：支出、收入、轉帳
    public TransactionType Type { get; private set; }


    // 金額
    public decimal Amount { get; private set; }


    // 分類，例如：飲食、交通、薪資
    public string Category { get; private set; } = string.Empty;

    public Guid? CategoryId { get; set; }

    public Category? CategoryEntity { get; set; }

    public int? GoalId { get; private set; }

    public Goal? Goal { get; private set; }

    // 由固定支出「已繳納」建立的交易；金額已計入固定支出總額，預算計算需排除。
    public Guid? FixedCommitmentId { get; private set; }

    public DateOnly? FixedCommitmentMonth { get; private set; }

    // 備註
    public string Note { get; private set; } = string.Empty;

    // 交易日期
    public DateOnly TransactionDate { get; private set; }


    // 使用哪個帳戶
    public Guid AccountId { get; private set; }


    // 對應帳戶
    public Account Account { get; private set; } = null!;


    // 轉帳目的帳戶
    // 如果不是轉帳，可以為 null
    public Guid? ToAccountId { get; private set; }

    public Account? ToAccount { get; private set; }


    public DateTime CreatedAtUtc { get; private set; }

    public DateTime UpdatedAtUtc { get; private set; }

    public bool IsDeleted { get; private set; }

    public DateTime? DeletedAt { get; private set; }

    public string? DeletedReason { get; private set; }

    public void AssociateWithGoal(Goal goal)
    {
        ArgumentNullException.ThrowIfNull(goal);
        Goal = goal;
        GoalId = goal.Id;
    }

    public void AssociateWithFixedCommitment(Guid fixedCommitmentId, DateOnly month)
    {
        FixedCommitmentId = fixedCommitmentId;
        FixedCommitmentMonth = new DateOnly(month.Year, month.Month, 1);
    }

    public void MarkAsDeleted(string reason)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(reason);

        var deletedAt = DateTime.UtcNow;
        IsDeleted = true;
        DeletedAt = deletedAt;
        DeletedReason = reason;
        UpdatedAtUtc = deletedAt;
    }
}