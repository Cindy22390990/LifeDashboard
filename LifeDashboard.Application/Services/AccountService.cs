using LifeDashboard.Application.Services.Interfaces;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Application.Features.V4.Services;
using LifeDashboard.Application.Features.V4.Models;

namespace LifeDashboard.Application.Services
{
    // 帳戶應用服務實作
    // 負責處理商業邏輯，並透過 Repository 操作資料，完全不依賴 EF Core
    public class AccountService : IAccountService
    {
        private readonly IAccountRepository _accountRepo;
        private readonly IUserPreferenceService _userPreferenceService;

        public AccountService(
            IAccountRepository accountRepo,
            IUserPreferenceService userPreferenceService)
        {
            _accountRepo = accountRepo; // 依賴注入 Repository
            _userPreferenceService = userPreferenceService;
        }

        public async Task<IEnumerable<AccountDto>> GetAllAccountsAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            var accounts =
                await _accountRepo.GetAllAsync(userId, cancellationToken);


            return accounts.Select(a => new AccountDto
            {
                Id = a.Id,
                Name = a.Name,
                Type = a.Type,
                CurrentBalance = a.CurrentBalance,
                IsSystemAccount = a.IsSystemAccount,
                AllowNegativeBalance = a.AllowNegativeBalance
            });
        }

        public async Task<AccountDto> GetAccountByIdAsync(
            Guid id,
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            var account = await _accountRepo.GetByIdAsync(
                id,
                userId,
                cancellationToken);

            if (account == null)
            {
                throw new KeyNotFoundException("找不到指定的帳戶。");
            }

            return new AccountDto
            {
                Id = account.Id,
                Name = account.Name,
                Type = account.Type,
                CurrentBalance = account.CurrentBalance,
                IsSystemAccount = account.IsSystemAccount,
                AllowNegativeBalance = account.AllowNegativeBalance
            };
        }

        public async Task<V4AccountDetails> GetV4AccountByIdAsync(
            Guid id,
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            var account = await _accountRepo.GetByIdAsync(
                id,
                userId,
                cancellationToken);

            if (account == null)
            {
                throw new KeyNotFoundException("找不到指定的帳戶。");
            }

            return ToV4AccountDetails(account);
        }

        public async Task<AccountDto> CreateAccountAsync(
            Guid userId,
            CreateAccountDto dto,
            CancellationToken cancellationToken = default)
        {
            var account = await CreateAccountCoreAsync(
                userId,
                dto,
                null,
                cancellationToken);

            return ToAccountDto(account);
        }

        public async Task<V4AccountDetails> CreateV4AccountAsync(
            Guid userId,
            CreateAccountDto dto,
            string? iconKey,
            CancellationToken cancellationToken = default)
        {
            var account = await CreateAccountCoreAsync(
                userId,
                dto,
                iconKey,
                cancellationToken);

            return ToV4AccountDetails(account);
        }

        private async Task<Account> CreateAccountCoreAsync(
            Guid userId,
            CreateAccountDto dto,
            string? iconKey,
            CancellationToken cancellationToken)
        {
            Console.WriteLine("==============");
            Console.WriteLine(userId);
            Console.WriteLine("==============");
            
            var account =
                new Account(
                    userId,
                    dto.Name,
                    dto.Type,
                    dto.InitialBalance,
                    allowNegativeBalance: dto.AllowNegativeBalance,
                    iconKey: iconKey);
            
            Console.WriteLine($"UserId = {account.UserId}");
            await _accountRepo.AddAsync(account, cancellationToken);

            await _accountRepo.SaveChangesAsync(cancellationToken);

            return account;
        }

        private static AccountDto ToAccountDto(Account account) =>
            new()
            {
                Id = account.Id,
                Name = account.Name,
                Type = account.Type,
                CurrentBalance = account.CurrentBalance,
                IsSystemAccount = account.IsSystemAccount,
                AllowNegativeBalance = account.AllowNegativeBalance
            };

        private static V4AccountDetails ToV4AccountDetails(Account account) =>
            new(
                account.Id,
                account.Name,
                account.Type,
                account.CurrentBalance,
                account.IsSystemAccount,
                account.AllowNegativeBalance,
                account.IconKey,
                account.IsDeleted);

        public async Task UpdateV4AccountAsync(
            Guid id,
            Guid userId,
            UpdateAccountDto dto,
            string? iconKey,
            bool iconKeyWasProvided,
            CancellationToken cancellationToken = default)
        {
            var account = await _accountRepo.GetByIdAsync(
                id,
                userId,
                cancellationToken);

            if (account == null)
            {
                throw new KeyNotFoundException("找不到指定的帳戶。");
            }

            account.UpdateDetails(dto.Name, dto.Type);
            account.AllowNegativeBalance = dto.AllowNegativeBalance;
            if (iconKeyWasProvided)
            {
                account.UpdateIconKey(iconKey);
            }

            await _accountRepo.SaveChangesAsync(cancellationToken);
        }

        public async Task UpdateAccountAsync(
            Guid id,
            Guid userId,
            UpdateAccountDto dto,
            CancellationToken cancellationToken = default)
        {
            var account =
                await _accountRepo.GetByIdAsync(
                    id,
                    userId,
                    cancellationToken);


            if (account == null)
            {
                throw new KeyNotFoundException(
                    "找不到指定的帳戶。");
            }


            account.UpdateDetails(
                dto.Name,
                dto.Type);
            account.AllowNegativeBalance = dto.AllowNegativeBalance;


            await _accountRepo.SaveChangesAsync(cancellationToken);
        }

        public async Task SoftDeleteAccountAsync(
            Guid id,
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            var account =
                await _accountRepo.GetByIdAsync(
                    id,
                    userId,
                    cancellationToken);


            if (account == null)
            {
                throw new KeyNotFoundException(
                    "找不到指定的帳戶。");
            }


            account.MarkAsDeleted();

            await _userPreferenceService.ClearDefaultExpenseAccountIfMatchesAsync(
                userId,
                id,
                cancellationToken);

            await _accountRepo.SaveChangesAsync(cancellationToken);
        }

        public async Task RestoreAccountAsync(
            Guid id,
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            var account = await _accountRepo.GetByIdAsync(
                id,
                userId,
                cancellationToken);

            if (account == null)
            {
                throw new KeyNotFoundException("找不到指定的帳戶。");
            }

            account.Restore();
            await _accountRepo.SaveChangesAsync(cancellationToken);
        }
    }
}