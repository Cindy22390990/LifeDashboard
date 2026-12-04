namespace LifeDashboard.Domain.Enums;

public enum CategoryInitializationStatus
{
    NotRequired = 1,
    InProgress = 2,
    RetryableFailure = 3,
    Completed = 4,
    Pending = 5
}
