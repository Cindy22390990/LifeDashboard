namespace LifeDashboard.Application.Exceptions;

public sealed class CategoryDeletionConflictException : Exception
{
    public CategoryDeletionConflictException(string message)
        : base(message)
    {
    }
}
