using LifeDashboard.Domain.Entities;
using Microsoft.EntityFrameworkCore;


namespace LifeDashboard.Infrastructure.Data
{
    // 資料庫上下文 (DbContext)
    // 負責定義程式碼裡的 Entities 要如何對應到資料庫的 Tables
    public class LifeDashboardDbContext : DbContext
    {
        public LifeDashboardDbContext(DbContextOptions<LifeDashboardDbContext> options)
            : base(options)
        {
        }

        // 現有的 DbSets (原本應該就有 Account, Transaction 等)
        public DbSet<Account> Accounts { get; set; }
        public DbSet<Transaction> Transactions { get; set; }
        public DbSet<Goal> Goals { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<FixedCommitment> FixedCommitments { get; set; }
        public DbSet<UserPreference> UserPreferences { get; set; }
        public DbSet<UserOnboarding> UserOnboardings { get; set; }
        public DbSet<BudgetPlan> BudgetPlans { get; set; }
        // ====== 這是我們新增的 ======
        // 系統設定資料表
        public DbSet<SystemSetting> SystemSettings { get; set; }

        // 設定 Entity 欄位與資料庫 Table 欄位的對應關係
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Category>(entity =>
            {
                entity.HasKey(category => category.Id);

                entity.Property(category => category.Name)
                    .IsRequired()
                    .HasMaxLength(50);

                entity.Property(category => category.Icon)
                    .IsRequired()
                    .HasMaxLength(10);

                entity.Property(category => category.BudgetLimit)
                    .HasPrecision(18, 2);

                entity.Ignore(category => category.SupportsBudgetLimit);

                entity.HasIndex(category => new
                {
                    category.UserId,
                    category.Name
                });

                entity.HasOne<User>()
                    .WithMany()
                    .HasForeignKey(category => category.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<FixedCommitment>(entity =>
            {
                entity.HasKey(commitment => commitment.Id);

                entity.Property(commitment => commitment.Name)
                    .IsRequired();

                entity.Property(commitment => commitment.MonthlyAmount)
                    .HasPrecision(18, 2);

                entity.Property(commitment => commitment.CommitmentType)
                    .IsRequired();

                entity.Property(commitment => commitment.StartMonth)
                    .IsRequired();

                entity.Property(commitment => commitment.DueDay)
                    .IsRequired(false);

                entity.HasIndex(commitment => new
                {
                    commitment.UserId,
                    commitment.StartMonth
                });

                entity.HasOne<Account>()
                    .WithMany()
                    .HasForeignKey(commitment => commitment.AccountId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne<User>()
                    .WithMany()
                    .HasForeignKey(commitment => commitment.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<SystemSetting>(entity =>
            {
                entity.HasKey(e => e.Id);

                entity.Property(e => e.ExpectedMonthlyIncome).HasPrecision(18, 2);
                entity.Property(e => e.LivingBudgetLimit).HasPrecision(18, 2);

                entity.HasOne<User>()
                    .WithOne(u => u.SystemSetting)
                    .HasForeignKey<SystemSetting>(s => s.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.OwnsOne(
                    e => e.Allocation,
                    allocation =>
                    {
                        allocation.Property(p => p.Living)
                            .HasColumnName("AllocLiving");

                        allocation.Property(p => p.Savings)
                            .HasColumnName("AllocSavings");

                        allocation.Property(p => p.Investment)
                            .HasColumnName("AllocInvestment");

                        allocation.Property(p => p.Entertainment)
                            .HasColumnName("AllocEntertainment");
                    });
            });

            modelBuilder.Entity<UserPreference>(entity =>
            {
                entity.HasKey(preference => preference.Id);

                entity.HasIndex(preference => preference.UserId)
                    .IsUnique();

                entity.Property(preference => preference.DefaultExpenseAccountId);
                entity.Property(preference => preference.DefaultCategoryId);

                entity.HasOne<User>()
                    .WithOne(user => user.UserPreference)
                    .HasForeignKey<UserPreference>(preference => preference.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<UserOnboarding>(entity =>
            {
                entity.HasKey(onboarding => onboarding.Id);

                entity.HasIndex(onboarding => onboarding.UserId)
                    .IsUnique();

                entity.Property(onboarding => onboarding.CategoryInitializationStatus)
                    .IsRequired();

                entity.Property(onboarding => onboarding.CategoryCatalogVersion);
                entity.Property(onboarding => onboarding.StartedAtUtc);
                entity.Property(onboarding => onboarding.CompletedAtUtc);
                entity.Property(onboarding => onboarding.LastAttemptAtUtc);
                entity.Property(onboarding => onboarding.UpdatedAtUtc)
                    .IsRequired();

                entity.HasOne<User>()
                    .WithOne()
                    .HasForeignKey<UserOnboarding>(onboarding => onboarding.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Account>(entity =>
            {
                entity.Property(account => account.Name)
                    .HasMaxLength(50);

                entity.Property(account => account.IconKey)
                    .HasMaxLength(50)
                    .IsRequired(false);

                entity.Property(account => account.InitialBalance)
                    .HasPrecision(18, 2);

                entity.Property(account => account.CurrentBalance)
                    .HasPrecision(18, 2);

                entity.Property(account => account.AllowNegativeBalance)
                    .HasDefaultValue(false)
                    .IsRequired();

                if (Database.IsSqlServer())
                {
                    entity.Property(account => account.RowVersion)
                        .IsRowVersion();
                }
                else
                {
                    entity.Ignore(account => account.RowVersion);
                }
            });

            modelBuilder.Entity<Transaction>(entity =>
            {
                entity.Property(t => t.Amount)
                    .HasPrecision(18, 2);

                entity.Property(t => t.IsDeleted)
                    .HasDefaultValue(false)
                    .IsRequired();

                entity.HasQueryFilter(t => !t.IsDeleted);

                entity.HasOne(t => t.Account)
                    .WithMany(a => a.Transactions)
                    .HasForeignKey(t => t.AccountId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(t => t.ToAccount)
                    .WithMany()
                    .HasForeignKey(t => t.ToAccountId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(t => t.CategoryEntity)
                    .WithMany()
                    .HasForeignKey(t => t.CategoryId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(t => t.Goal)
                    .WithMany()
                    .HasForeignKey(t => t.GoalId)
                    .OnDelete(DeleteBehavior.SetNull);

                entity.HasOne<FixedCommitment>()
                    .WithMany()
                    .HasForeignKey(t => t.FixedCommitmentId)
                    .OnDelete(DeleteBehavior.SetNull);

                // 同一固定支出每月只能有一筆未刪除的繳納交易。
                entity.HasIndex(t => new { t.FixedCommitmentId, t.FixedCommitmentMonth })
                    .IsUnique()
                    .HasFilter("[FixedCommitmentId] IS NOT NULL AND [IsDeleted] = 0");
            });


            modelBuilder.Entity<Goal>(entity =>
            {
                entity.Property(goal => goal.TargetAmount)
                    .HasPrecision(18, 2);

                entity.Property(goal => goal.CurrentAmount)
                    .HasPrecision(18, 2);

                entity.HasIndex(goal => goal.UserId);

                entity.HasOne<User>()
                    .WithMany()
                    .HasForeignKey(goal => goal.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<BudgetPlan>(entity =>
            {
                entity.HasKey(plan => plan.Id);

                entity.Property(plan => plan.UserId)
                    .IsRequired();

                entity.Property(plan => plan.StartDate)
                    .IsRequired();

                entity.Property(plan => plan.EndDate)
                    .IsRequired();

                entity.Property(plan => plan.BudgetLimit)
                    .HasPrecision(18, 2)
                    .IsRequired();

                entity.Property(plan => plan.Status)
                    .IsRequired();

                entity.Property(plan => plan.CreatedAt)
                    .IsRequired();

                entity.Property(plan => plan.UpdatedAt)
                    .IsRequired();

                entity.HasIndex(plan => new
                {
                    plan.UserId,
                    plan.Status
                });

                entity.HasIndex(plan => new
                {
                    plan.UserId,
                    plan.StartDate,
                    plan.EndDate
                });

                entity.HasOne<User>()
                    .WithMany()
                    .HasForeignKey(plan => plan.UserId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

        }
    }
}