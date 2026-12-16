using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Features.V4.Models;

namespace LifeDashboard.Application.Services.Interfaces;

    // 帳戶應用服務介面
    // 定義前端可以對帳戶執行的所有操作
    public interface IAccountService
    {
        // 取得帳戶列表
        Task<IEnumerable<AccountDto>>
            GetAllAccountsAsync(
                Guid userId,
                CancellationToken cancellationToken = default);

        Task<AccountDto>
            GetAccountByIdAsync(
                Guid id,
                Guid userId,
                CancellationToken cancellationToken = default);

        // 新增帳戶
        Task<AccountDto>
            CreateAccountAsync(
                Guid userId,
                CreateAccountDto dto,
                CancellationToken cancellationToken = default);

        Task<V4AccountDetails>
            GetV4AccountByIdAsync(
                Guid id,
                Guid userId,
                CancellationToken cancellationToken = default);

        Task<V4AccountDetails>
            CreateV4AccountAsync(
                Guid userId,
                CreateAccountDto dto,
                string? iconKey,
                CancellationToken cancellationToken = default);

        Task UpdateV4AccountAsync(
            Guid id,
            Guid userId,
            UpdateAccountDto dto,
            string? iconKey,
            bool iconKeyWasProvided,
            CancellationToken cancellationToken = default);

        // 修改帳戶 (不回傳值，使用 HTTP 204 No Content)
       Task UpdateAccountAsync(
            Guid id,
            Guid userId,
            UpdateAccountDto dto,
            CancellationToken cancellationToken = default);

        // 軟刪除帳戶
         Task SoftDeleteAccountAsync(
            Guid id,
            Guid userId,
            CancellationToken cancellationToken = default);

         Task RestoreAccountAsync(
             Guid id,
             Guid userId,
             CancellationToken cancellationToken = default);
    }
