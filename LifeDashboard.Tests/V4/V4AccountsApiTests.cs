using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Domain.Enums;
using LifeDashboard.Domain.Entities;
using LifeDashboard.Infrastructure.Data;
using LifeDashboard.Tests.Helpers;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace LifeDashboard.Tests.V4;

public sealed class V4AccountsApiTests
{
    private static HttpClient CreateAuthenticatedClient(
        CustomWebApplicationFactory factory,
        Guid userId)
    {
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                CustomWebApplicationFactory.CreateJwt(userId));
        return client;
    }

    [Fact]
    public async Task GetAccounts_ShouldReturnReadModel_WhenAuthenticated()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsRead", "test-hash");
        var cashflow = new Account(
            user.Id,
            "Daily",
            AccountType.Cashflow,
            1_000m);
        var saving = new Account(
            user.Id,
            "Emergency",
            AccountType.Saving,
            5_000m);
        var investment = new Account(
            user.Id,
            "Brokerage",
            AccountType.Investment,
            12_000m);
        var deleted = new Account(
            user.Id,
            "Deleted",
            AccountType.Cashflow,
            999m);
        deleted.MarkAsDeleted();
        var system = new Account(
            user.Id,
            "System",
            AccountType.Cashflow,
            888m,
            isSystemAccount: true);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.AddRange(cashflow, saving, investment, deleted, system);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync("/api/accounts");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<AccountsReadDto>();

        Assert.NotNull(result);
        Assert.Equal(18_000m, result.TotalAssets);
        Assert.Equal(3, result.Items.Count);
        Assert.Contains(result.Items, account =>
            account.Id == investment.Id &&
            account.AccountType == "Invest");
        Assert.DoesNotContain(result.Items, account =>
            account.Id == deleted.Id ||
            account.Id == system.Id);
    }

    [Fact]
    public async Task GetAccounts_ShouldIncludeDisabledAccounts_WhenRequested()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsIncludeDisabled", "test-hash");
        var active = new Account(
            user.Id,
            "Active",
            AccountType.Cashflow,
            1_000m);
        var disabled = new Account(
            user.Id,
            "Disabled",
            AccountType.Saving,
            500m);
        disabled.MarkAsDeleted();

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.AddRange(active, disabled);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync(
            "/api/accounts?includeDisabled=true");
        var result = await response.Content.ReadFromJsonAsync<AccountsReadDto>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(result);
        Assert.Equal(1_000m, result.TotalAssets);
        Assert.Equal(2, result.Items.Count);
        Assert.Contains(result.Items, item =>
            item.Id == active.Id && !item.IsDisabled);
        Assert.Contains(result.Items, item =>
            item.Id == disabled.Id && item.IsDisabled);
    }

    [Fact]
    public async Task GetAccounts_ShouldReturnEmptyReadModel_WhenNoEligibleAccounts()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsEmpty", "test-hash");
        var system = new Account(
            user.Id,
            "System",
            AccountType.Cashflow,
            100m,
            isSystemAccount: true);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(system);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync("/api/accounts");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<AccountsReadDto>();

        Assert.NotNull(result);
        Assert.Equal(0m, result.TotalAssets);
        Assert.Empty(result.Items);
    }

    [Fact]
    public async Task GetAccounts_ShouldReturnUnauthorized_WhenNoAuthentication()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/accounts");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task GetAccounts_ShouldNotLeakAnotherUsersAccounts()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var owner = new User("V4AccountsOwner", "test-hash");
        var otherUser = new User("V4AccountsOther", "test-hash");
        var ownerAccount = new Account(
            owner.Id,
            "Owner",
            AccountType.Cashflow,
            400m);
        var otherAccount = new Account(
            otherUser.Id,
            "Other",
            AccountType.Saving,
            900m);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.AddRange(owner, otherUser);
            db.Accounts.AddRange(ownerAccount, otherAccount);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, owner.Id);
        using var response = await client.GetAsync("/api/accounts");
        var result = await response.Content.ReadFromJsonAsync<AccountsReadDto>();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotNull(result);
        Assert.Equal(400m, result.TotalAssets);
        Assert.Single(result.Items);
        Assert.Equal(ownerAccount.Id, result.Items[0].Id);
    }

    [Fact]
    public async Task CreateAccount_ShouldReturnCreatedAccount_WhenRequestIsValid()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsCreate", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PostAsJsonAsync(
            "/api/accounts",
            new CreateAccountRequestDto
            {
                Name = "Daily",
                Type = AccountType.Cashflow,
                InitialBalance = 1_200m,
                AllowNegativeBalance = true
            });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<AccountMutationResponseDto>();

        Assert.NotNull(result);
        Assert.Equal("Daily", result.Name);
        Assert.Equal(AccountType.Cashflow, result.Type);
        Assert.Equal(1_200m, result.CurrentBalance);
        Assert.True(result.AllowNegativeBalance);
        Assert.Null(result.IconKey);
        Assert.EndsWith($"/api/accounts/{result.Id}", response.Headers.Location?.ToString());
    }

    [Fact]
    public async Task AccountIconKey_ShouldRoundTripThroughV4CreateReadAndUpdate()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsIconRoundTrip", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var createResponse = await client.PostAsJsonAsync(
            "/api/accounts",
            new CreateAccountRequestDto
            {
                Name = "Everyday",
                Type = AccountType.Cashflow,
                InitialBalance = 250m,
                IconKey = "wallet"
            });

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        var created = await createResponse.Content
            .ReadFromJsonAsync<AccountMutationResponseDto>();
        Assert.NotNull(created);
        Assert.Equal("wallet", created.IconKey);

        using var listResponse = await client.GetAsync("/api/accounts");
        var list = await listResponse.Content.ReadFromJsonAsync<AccountsReadDto>();
        Assert.Equal(HttpStatusCode.OK, listResponse.StatusCode);
        Assert.NotNull(list);
        Assert.Contains(list.Items, item =>
            item.Id == created.Id && item.IconKey == "wallet");

        using var preserveResponse = await client.PutAsJsonAsync(
            $"/api/accounts/{created.Id}",
            new UpdateAccountRequestDto
            {
                Name = "Everyday",
                Type = AccountType.Cashflow,
                AllowNegativeBalance = false
            });
        Assert.Equal(HttpStatusCode.NoContent, preserveResponse.StatusCode);

        using var updateResponse = await client.PutAsJsonAsync(
            $"/api/accounts/{created.Id}",
            new UpdateAccountRequestDto
            {
                Name = "Everyday",
                Type = AccountType.Cashflow,
                AllowNegativeBalance = false,
                IconKey = "bank"
            });
        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);

        using var detailResponse = await client.GetAsync($"/api/accounts/{created.Id}");
        var details = await detailResponse.Content
            .ReadFromJsonAsync<AccountMutationResponseDto>();
        Assert.Equal(HttpStatusCode.OK, detailResponse.StatusCode);
        Assert.NotNull(details);
        Assert.Equal("bank", details.IconKey);
    }

    [Fact]
    public async Task CreateAccount_ShouldReturnBadRequest_WhenIconKeyIsUnsupported()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsIconInvalidCreate", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PostAsJsonAsync(
            "/api/accounts",
            new CreateAccountRequestDto
            {
                Name = "Invalid",
                Type = AccountType.Cashflow,
                InitialBalance = 100m,
                IconKey = "not-a-supported-icon"
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateAccount_ShouldReturnBadRequest_WhenIconKeyIsUnsupported()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsIconInvalidUpdate", "test-hash");
        var account = new Account(
            user.Id,
            "Daily",
            AccountType.Cashflow,
            100m);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsJsonAsync(
            $"/api/accounts/{account.Id}",
            new UpdateAccountRequestDto
            {
                Name = "Daily",
                Type = AccountType.Cashflow,
                AllowNegativeBalance = false,
                IconKey = "not-a-supported-icon"
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task CreateAccount_ShouldReturnBadRequest_WhenNameIsInvalid()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsCreateInvalid", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PostAsJsonAsync(
            "/api/accounts",
            new CreateAccountRequestDto
            {
                Name = string.Empty,
                Type = AccountType.Cashflow,
                InitialBalance = 100m,
                AllowNegativeBalance = false
            });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateAccount_ShouldUpdateAccount_WhenAccountExists()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsUpdate", "test-hash");
        var account = new Account(
            user.Id,
            "Daily",
            AccountType.Cashflow,
            1_200m);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsJsonAsync(
            $"/api/accounts/{account.Id}",
            new UpdateAccountRequestDto
            {
                Name = "Savings",
                Type = AccountType.Saving,
                AllowNegativeBalance = true
            });

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        await using var verifyScope = factory.Services.CreateAsyncScope();
        var verifyDb = verifyScope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
        var updatedAccount = await verifyDb.Accounts
            .AsNoTracking()
            .SingleAsync(item => item.Id == account.Id);

        Assert.Equal("Savings", updatedAccount.Name);
        Assert.Equal(AccountType.Saving, updatedAccount.Type);
        Assert.True(updatedAccount.AllowNegativeBalance);
    }

    [Fact]
    public async Task UpdateAccount_ShouldReturnNotFound_WhenAccountDoesNotExist()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsUpdateMissing", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsJsonAsync(
            $"/api/accounts/{Guid.NewGuid()}",
            new UpdateAccountRequestDto
            {
                Name = "Missing",
                Type = AccountType.Cashflow,
                AllowNegativeBalance = false
            });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteAccount_ShouldSoftDeleteAccount_WhenAccountExists()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsDelete", "test-hash");
        var account = new Account(
            user.Id,
            "Daily",
            AccountType.Cashflow,
            1_200m);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.DeleteAsync($"/api/accounts/{account.Id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        await using var verifyScope = factory.Services.CreateAsyncScope();
        var verifyDb = verifyScope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
        var deletedAccount = await verifyDb.Accounts
            .AsNoTracking()
            .SingleAsync(item => item.Id == account.Id);
        Assert.True(deletedAccount.IsDeleted);
    }

    [Fact]
    public async Task DeleteAccount_ShouldRejectSystemAccount()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsDeleteSystem", "test-hash");
        var account = new Account(
            user.Id,
            "System",
            AccountType.Cashflow,
            100m,
            isSystemAccount: true);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.DeleteAsync($"/api/accounts/{account.Id}");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task DisablingDefaultAccount_clears_preference_and_restore_does_not_restore_it(
        bool useLegacyApi)
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User(
            useLegacyApi ? "LegacyDefaultAccountDisable" : "V4DefaultAccountDisable",
            "test-hash");
        var account = new Account(
            user.Id,
            "Default expense",
            AccountType.Cashflow,
            1_200m);
        var category = new Category(
            user.Id,
            "Dining",
            "◇",
            BucketType.Living,
            supportsExpense: true,
            supportsIncome: false);
        var preference = new UserPreference(
            user.Id,
            account.Id,
            category.Id);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            db.Categories.Add(category);
            db.UserPreferences.Add(preference);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        var deleteRoute = useLegacyApi ? "/api/Account" : "/api/accounts";
        using var deleteResponse = await client.DeleteAsync(
            $"{deleteRoute}/{account.Id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        await using (var verifyScope = factory.Services.CreateAsyncScope())
        {
            var verifyDb = verifyScope.ServiceProvider
                .GetRequiredService<LifeDashboardDbContext>();
            var disabledPreference = await verifyDb.UserPreferences
                .AsNoTracking()
                .SingleAsync(item => item.UserId == user.Id);
            var disabledAccount = await verifyDb.Accounts
                .AsNoTracking()
                .SingleAsync(item => item.Id == account.Id);

            Assert.True(disabledAccount.IsDeleted);
            Assert.Null(disabledPreference.DefaultExpenseAccountId);
            Assert.Equal(category.Id, disabledPreference.DefaultCategoryId);
        }

        using var restoreResponse = await client.PutAsync(
            $"/api/accounts/{account.Id}/restore",
            content: null);
        Assert.Equal(HttpStatusCode.NoContent, restoreResponse.StatusCode);

        await using var restoredScope = factory.Services.CreateAsyncScope();
        var restoredDb = restoredScope.ServiceProvider
            .GetRequiredService<LifeDashboardDbContext>();
        var restoredPreference = await restoredDb.UserPreferences
            .AsNoTracking()
            .SingleAsync(item => item.UserId == user.Id);
        var restoredAccount = await restoredDb.Accounts
            .AsNoTracking()
            .SingleAsync(item => item.Id == account.Id);

        Assert.False(restoredAccount.IsDeleted);
        Assert.Null(restoredPreference.DefaultExpenseAccountId);
        Assert.Equal(category.Id, restoredPreference.DefaultCategoryId);
    }

    [Fact]
    public async Task GetAccountById_ShouldReturnEditFields()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsEditDetails", "test-hash");
        var account = new Account(
            user.Id,
            "Daily",
            AccountType.Cashflow,
            1_200m,
            allowNegativeBalance: true);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync($"/api/accounts/{account.Id}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<AccountMutationResponseDto>();

        Assert.NotNull(result);
        Assert.Equal(account.Id, result.Id);
        Assert.Equal("Daily", result.Name);
        Assert.Equal(AccountType.Cashflow, result.Type);
        Assert.Equal(1_200m, result.CurrentBalance);
        Assert.False(result.IsSystemAccount);
        Assert.True(result.AllowNegativeBalance);
        Assert.False(result.IsDisabled);
    }

    [Fact]
    public async Task GetDisabledAccountById_ShouldReturnIsDisabled()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsDisabledDetails", "test-hash");
        var account = new Account(
            user.Id,
            "Disabled",
            AccountType.Cashflow,
            1_200m);
        account.MarkAsDeleted();

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.GetAsync($"/api/accounts/{account.Id}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<AccountMutationResponseDto>();

        Assert.NotNull(result);
        Assert.Equal(account.Id, result.Id);
        Assert.True(result.IsDisabled);
    }

    [Fact]
    public async Task RestoreAccount_ShouldRestoreDisabledAccount()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsRestore", "test-hash");
        var account = new Account(
            user.Id,
            "Disabled",
            AccountType.Cashflow,
            1_200m);
        account.MarkAsDeleted();

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsync(
            $"/api/accounts/{account.Id}/restore",
            content: null);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

        await using var verifyScope = factory.Services.CreateAsyncScope();
        var verifyDb = verifyScope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
        var restoredAccount = await verifyDb.Accounts
            .AsNoTracking()
            .SingleAsync(item => item.Id == account.Id);
        Assert.False(restoredAccount.IsDeleted);
    }

    [Fact]
    public async Task RestoreAccount_ShouldReturnNotFound_WhenAccountDoesNotExist()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsRestoreMissing", "test-hash");

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsync(
            $"/api/accounts/{Guid.NewGuid()}/restore",
            content: null);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task RestoreAccount_ShouldRejectSystemAccount()
    {
        using var factory = new CustomWebApplicationFactory();
        await factory.InitializeDatabaseAsync();
        var user = new User("V4AccountsRestoreSystem", "test-hash");
        var account = new Account(
            user.Id,
            "System",
            AccountType.Cashflow,
            100m,
            isSystemAccount: true);

        await using (var scope = factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
            db.Users.Add(user);
            db.Accounts.Add(account);
            db.Entry(account).Property(item => item.IsDeleted).CurrentValue = true;
            await db.SaveChangesAsync();
        }

        using var client = CreateAuthenticatedClient(factory, user.Id);
        using var response = await client.PutAsync(
            $"/api/accounts/{account.Id}/restore",
            content: null);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);

        await using var verifyScope = factory.Services.CreateAsyncScope();
        var verifyDb = verifyScope.ServiceProvider.GetRequiredService<LifeDashboardDbContext>();
        var unchangedAccount = await verifyDb.Accounts
            .AsNoTracking()
            .SingleAsync(item => item.Id == account.Id);
        Assert.True(unchangedAccount.IsDeleted);
    }
}
