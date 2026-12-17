namespace LifeDashboard.Domain.Entities;

public static class AccountIconKeys
{
    public const string Bank = "bank";
    public const string Wallet = "wallet";
    public const string Cash = "cash";
    public const string Card = "card";
    public const string PiggyBank = "piggy-bank";
    public const string Investment = "investment";

    public static bool IsSupported(string? iconKey) =>
        iconKey is Bank or Wallet or Cash or Card or PiggyBank or Investment;
}
