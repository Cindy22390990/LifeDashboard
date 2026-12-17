# Graph Report - LifeDashboard  (2026-12-15)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 3607 nodes · 12736 edges · 130 communities (116 shown, 14 thin omitted)
- Extraction: 85% EXTRACTED · 15% INFERRED · 0% AMBIGUOUS · INFERRED: 1884 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `28611870`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69
- Community 70
- Community 71
- Community 72
- Community 73
- Community 74
- Community 75
- Community 76
- Community 77
- Community 78
- Community 79
- Community 80
- Community 81
- Community 82
- Community 83
- Community 84
- Community 85
- Community 86
- Community 87
- Community 88
- Community 89
- Community 90
- Community 91
- Community 92
- Community 93
- Community 94
- Community 95
- Community 96
- Community 97
- Community 98
- Community 99
- Community 100
- Community 101
- Community 102
- Community 103
- Community 104
- Community 105
- Community 106
- Community 107
- Community 108
- Community 109
- Community 110
- Community 111
- Community 112
- Community 113
- Community 114
- Community 115
- Community 116
- Community 117
- Community 118
- Community 120
- Community 121
- Community 122
- Community 123
- Community 124
- Community 125
- Community 126

## God Nodes (most connected - your core abstractions)
1. `LifeDashboardDbContext` - 146 edges
2. `CustomWebApplicationFactory` - 140 edges
3. `Account` - 134 edges
4. `User` - 125 edges
5. `LifeDashboard.Domain.Enums` - 104 edges
6. `react` - 94 edges
7. `LifeDashboard.Domain.Entities` - 91 edges
8. `Transaction` - 81 edges
9. `LifeDashboard.Application.Models.DTOs` - 74 edges
10. `@tanstack/react-query` - 73 edges

## Surprising Connections (you probably didn't know these)
- `CategoryReadProjection` --references--> `BucketType`  [EXTRACTED]
  LifeDashboard.Application/Features/V4/Models/CategoryReadProjection.cs → LifeDashboard.Domain/Enums/BucketType.cs
- `SettingController` --references--> `ISettingService`  [EXTRACTED]
  LifeDashboard.Api/Controllers/SettingController.cs → LifeDashboard.Application/Services/Interfaces/ISettingService.cs
- `RecentTransactionDto` --references--> `TransactionType`  [EXTRACTED]
  LifeDashboard.Application/Features/Dashboard/Dtos/RecentTransactionDto.cs → LifeDashboard.Domain/Enums/TransactionType.cs
- `RecentTransactionProjection` --references--> `TransactionType`  [EXTRACTED]
  LifeDashboard.Application/Features/Dashboard/Models/RecentTransactionProjection.cs → LifeDashboard.Domain/Enums/TransactionType.cs
- `V4TransactionQuery` --references--> `TransactionType`  [EXTRACTED]
  LifeDashboard.Application/Features/V4/Interfaces/IV4Readers.cs → LifeDashboard.Domain/Enums/TransactionType.cs

## Import Cycles
- None detected.

## Communities (130 total, 14 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (27): BudgetRadarController, CalendarTransactionProjection, DashboardCalendarDayProjection, CategoryReadProjection, SystemSettingDto, Entertainment, Investment, Living (+19 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (33): DapperProductRepository, EfCoreProductRepository, IProductRepository, Product, Category, CategoryId, CreatedAt, Id (+25 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (70): MonthlyReportCategoryDto, MonthlyReportDailyExpenseDto, DashboardCard(), DashboardCardProps, DashboardV4Navigation(), navigationItems, FeatureComingSoon(), FeatureComingSoonProps (+62 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (27): GoalController, AccountNotFoundException, IUnitOfWork, GoalDto, CompletedDate, CurrentAmount, GoalType, Id (+19 more)

### Community 4 - "Community 4"
Cohesion: 0.05
Nodes (66): GoalPurchaseRequestDto, UpdateGoalRequestDto, BucketType, getGoalCompletionPercentage(), GoalTierGroup, goalTiers, groupGoalsByTier(), GoalStatus (+58 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (18): AccountController, CategoryController, FixedCommitmentController, SettingController, TestController, TransactionController, UserController, V4AccountsController (+10 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (13): LifeDashboard.Tests.Registration, LifeDashboard.Application.CategoryTemplates, LifeDashboard.Domain.Enums, LifeDashboard.Application.CategoryInitialization, LifeDashboard.Application.Features.V4.Models, LifeDashboard.Infrastructure.Data, LifeDashboard.Tests.Transaction, LifeDashboard.Infrastructure.Repositories (+5 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (28): LifeDashboard.Application.Features.Dashboard.Dtos, DashboardController, CalendarDaySummaryDto, DashboardAccountDto, DashboardCalendarMonthDto, DashboardDayDetailDto, DashboardSummaryDto, DayTransactionItemDto (+20 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (27): CreateAccountRequestDto, AllowNegativeBalance, IconKey, InitialBalance, Name, Type, UpdateAccountRequestDto, AllowNegativeBalance (+19 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (28): DashboardV4Controller, ICategoryInitializationCoordinator, DashboardV4HomeDto, MonthlyFinancialProgressDto, V4HomeTransactionItemDto, IV4AccountsReader, IV4CategoryReader, IV4HomeReader (+20 more)

### Community 10 - "Community 10"
Cohesion: 0.09
Nodes (32): LifeDashboard.Tests.AccountPolicy, LifeDashboard.Tests.Dashboard, LifeDashboard.Tests.Helpers, LifeDashboard.Tests.FixedCommitmentFeature, LifeDashboard.Tests.Reports, LifeDashboard.Tests.V4, LifeDashboard.Domain.ValueObjects, Transaction (+24 more)

### Community 11 - "Community 11"
Cohesion: 0.09
Nodes (12): LifeDashboard.Infrastructure.Migrations, Class1, InitialCreate, AddTransactionSoftDelete, AddV4UserPreference, AddCategoryCapability, AddCategorySourceTemplateKey, AddUserOnboarding (+4 more)

### Community 12 - "Community 12"
Cohesion: 0.07
Nodes (11): LifeDashboard.Application.Models, LifeDashboard.Application.Registration, LifeDashboard.Application.Services, LifeDashboard.Application.Models.ReadModels, LifeDashboard.Application.Models.DTOs, LifeDashboard.Application.Models.Queries, LifeDashboard.Application.Services.Interfaces, LifeDashboard.Application.Models.DTOs.Auth (+3 more)

### Community 13 - "Community 13"
Cohesion: 0.10
Nodes (37): DashboardV4Client, ReportRangeType, AccountBalanceTrendDto, AccountBalanceTrendPointDto, AccountMutationResponseDto, CreateAccountRequestDto, UpdateAccountRequestDto, AccountsReadDto (+29 more)

### Community 14 - "Community 14"
Cohesion: 0.08
Nodes (36): ApiError, AccountSummaryViewModel, BudgetRadarViewModel, GoalProgressViewModel, RecentTransactionItemViewModel, SectionState, CurrencyFormatOptions, formatCurrency() (+28 more)

### Community 15 - "Community 15"
Cohesion: 0.09
Nodes (33): CreateGoalRequestDto, GoalDepositRequestDto, GoalTierMutationValue, GoalTypeMutationValue, GoalReadDto, MonthlyReportDto, dashboardV4Client, accountsKey (+25 more)

### Community 16 - "Community 16"
Cohesion: 0.07
Nodes (35): CreateFixedCommitmentRequestDto, UpdateFixedCommitmentRequestDto, FixedCommitmentReadDto, FixedCommitmentSummaryItemDto, CommitmentType, createdCommitment, Probe(), request (+27 more)

### Community 17 - "Community 17"
Cohesion: 0.13
Nodes (5): CategoryReadDto, AccountNegativeBalanceApiTests, DashboardV3SummaryApiTests, CustomWebApplicationFactory, V4CategoriesApiTests

### Community 18 - "Community 18"
Cohesion: 0.07
Nodes (26): AccountTypeMutationValue, queryClient, AccountDetailQueryData, renderAndRead(), Probe(), useAccountDetailQuery(), radarState, Probe() (+18 more)

### Community 19 - "Community 19"
Cohesion: 0.08
Nodes (25): request(), invalidateAfterAccountWrite(), Probe(), useCreateAccountMutation(), Probe(), useDeleteAccountMutation(), Probe(), usePreferenceQuery() (+17 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (26): Category, BucketType, CreatedAt, Icon, Id, Name, SourceTemplateKey, SupportsExpense (+18 more)

### Community 21 - "Community 21"
Cohesion: 0.10
Nodes (32): HomeTransactionItemDto, MonthlyProgressDto, ApiError, DashboardSummaryState, getErrorMessage(), useDashboardSummaryStore, DashboardSummaryService, mapAccountType() (+24 more)

### Community 22 - "Community 22"
Cohesion: 0.11
Nodes (20): NoCashflowAccountException, TransactionDefaultResolver, Account, AllowNegativeBalance, CreatedAtUtc, CurrentBalance, IconKey, Id (+12 more)

### Community 23 - "Community 23"
Cohesion: 0.13
Nodes (7): LifeDashboard.Api.Extensions, LifeDashboard.Application.Features.V4.Services, LifeDashboard.Application.Features.V4.Interfaces, LifeDashboard.Application.Exceptions, LifeDashboard.Api.Middleware, LifeDashboard.Api.Controllers, LifeDashboard.Application.Features.V4.Dtos

### Community 24 - "Community 24"
Cohesion: 0.09
Nodes (31): CalendarDayDetailViewModel, CalendarMonthViewModel, DashboardViewModel, DashboardFetchOptions, IDashboardDataSource, CalendarMonthKey, CalendarRequestState, CalendarSelection (+23 more)

### Community 25 - "Community 25"
Cohesion: 0.08
Nodes (21): FixedCommitmentDto, CommitmentType, DueDay, EndMonth, Id, MonthlyAmount, Name, StartMonth (+13 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (40): devDependencies, eslint@^10.10.0, @eslint/js@^9.39.5, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.6, globals@^17.12.0, jsdom@^31.0.1, @types/node@^24.13.3 (+32 more)

### Community 27 - "Community 27"
Cohesion: 0.10
Nodes (29): AccountType, BudgetHealthStatus, CalendarActivityMarker, CalendarDaySummaryViewModel, DashboardTransactionType, TransactionType, DashboardV3SummaryState, getErrorMessage() (+21 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (32): FilterChip(), FilterChipProps, SearchBar(), SearchBarProps, TransactionDateGroup(), TransactionDateGroupProps, TransactionList(), TransactionListProps (+24 more)

### Community 29 - "Community 29"
Cohesion: 0.10
Nodes (30): CreateTransactionType, ApiError, ApiErrorFields, CATEGORY_INITIALIZATION_FAILED, CATEGORY_INITIALIZATION_PENDING, isRecord(), parseErrors(), parseProblemDetails() (+22 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (23): UpdateCategoryRequestDto, Probe(), useDeleteCategoryMutation(), Probe(), request, UpdateCategoryVariables, useUpdateCategoryMutation(), bucketTypeLabels (+15 more)

### Community 31 - "Community 31"
Cohesion: 0.14
Nodes (14): UserPreferenceService, UserPreferenceValidator, IAccountRepository, ICategoryRepository, IUserPreferenceRepository, UserPreference, DefaultCategoryId, DefaultExpenseAccountId (+6 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (19): V4AccountDetails, AccountDto, AllowNegativeBalance, CurrentBalance, Id, IsSystemAccount, Name, Type (+11 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (29): HeroStatsViewModel, formatSensitiveMoney(), HeroStats(), HeroStatsProps, AccountEmptyState(), AccountEmptyStateProps, AccountItem(), AccountItemProps (+21 more)

### Community 34 - "Community 34"
Cohesion: 0.15
Nodes (11): QuickCreateTransactionRequest, User, Accounts, CreatedAt, Id, PasswordHash, SystemSetting, Transactions (+3 more)

### Community 35 - "Community 35"
Cohesion: 0.11
Nodes (10): V4TransactionsController, CreateV4TransactionRequest, TransactionListResponseDto, V4TransactionItemDto, V4TransactionQuery, V4TransactionListProjection, V4TransactionProjection, ITransactionDefaultResolver (+2 more)

### Community 36 - "Community 36"
Cohesion: 0.19
Nodes (12): GoalPurchaseRequest, AccountId, ActualAmount, CategoryId, Note, GoalPurchaseApiTests, PurchaseFailurePoint, AfterSaveChanges (+4 more)

### Community 37 - "Community 37"
Cohesion: 0.12
Nodes (7): LifeDashboard.Infrastructure.Security, LifeDashboard.Tests.Onboarding, LifeDashboard.Application.Onboarding, LifeDashboard.Tests.Goal, LifeDashboard.Application.Interfaces.Security, LifeDashboard.Api, ClaimsPrincipalExtensions

### Community 38 - "Community 38"
Cohesion: 0.20
Nodes (6): OnboardingController, OnboardingStatusResponseDto, IOnboardingOrchestrator, OnboardingStatusDto, OnboardingControllerTests, OnboardingStatusControllerTests

### Community 39 - "Community 39"
Cohesion: 0.09
Nodes (31): LifeDashboard.Api, net10.0, System.Security.Cryptography.Pkcs (10.0.13), LifeDashboard.Application, Microsoft.EntityFrameworkCore (10.0.13), System.Security.Cryptography.Pkcs (10.0.13), LifeDashboard.Domain, Microsoft.EntityFrameworkCore (10.0.13) (+23 more)

### Community 40 - "Community 40"
Cohesion: 0.11
Nodes (11): ReportsController, AccountBalanceTrendAccountRecord, AccountBalanceTrendReadData, AccountBalanceTrendTransactionRecord, AccountBalanceTrendDto, AccountBalanceTrendPointDto, IAccountBalanceTrendRepository, AccountBalanceTrendService (+3 more)

### Community 41 - "Community 41"
Cohesion: 0.12
Nodes (24): AccountReadItemDto, AccountState, AccountType, IAccount, ICreateAccountPayload, IUpdateAccountPayload, AccountIconKey, AccountRepository (+16 more)

### Community 42 - "Community 42"
Cohesion: 0.15
Nodes (7): GoalDepositSecurityAndAtomicityTests, DepositFailurePoint, AfterSaveChanges, BeforeCommit, None, DepositTestFactory, SeededUsers

### Community 43 - "Community 43"
Cohesion: 0.15
Nodes (18): mockedOnboardingApi, OnboardingLifecycleApp(), renderApp(), ApiError, applyStatus(), getErrorMessage(), OnboardingState, mockedOnboardingApi (+10 more)

### Community 44 - "Community 44"
Cohesion: 0.14
Nodes (17): TransactionDto, AccountId, AccountName, Amount, CategoryEntityId, CategoryId, Description, Id (+9 more)

### Community 45 - "Community 45"
Cohesion: 0.14
Nodes (17): App(), OnboardingBootstrapActions, synchronizeAuthenticatedOnboarding(), useAuthenticatedOnboardingBootstrap(), AuthState, useAuthStore, AuthApp(), Dashboard() (+9 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (12): AuthController, IPasswordHasher, ITokenGenerator, LoginRequest, Password, Username, LoginResponse, Token (+4 more)

### Community 47 - "Community 47"
Cohesion: 0.16
Nodes (9): RegisterRequest, Password, Username, IRegisterUserWorkflow, RegisterUserWorkflow, IUserRepository, AuthService, UserRepository (+1 more)

### Community 48 - "Community 48"
Cohesion: 0.10
Nodes (16): i18next@^27.1.5, changeAppLanguage(), getInitialLanguage(), isSupportedLanguage(), languageStorageKey, normalizeLanguage(), SupportedLanguage, supportedLanguages (+8 more)

### Community 49 - "Community 49"
Cohesion: 0.14
Nodes (3): UnitOfWork, AccountDebitServiceTests, SqlServerAccountConcurrencyTests

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (10): CategoryDto, BucketType, CreatedAt, Icon, Id, Name, SupportsExpense, SupportsIncome (+2 more)

### Community 51 - "Community 51"
Cohesion: 0.17
Nodes (10): UserOnboarding, CategoryCatalogVersion, CategoryInitializationStatus, CompletedAtUtc, Id, LastAttemptAtUtc, StartedAtUtc, UpdatedAtUtc (+2 more)

### Community 52 - "Community 52"
Cohesion: 0.14
Nodes (20): useAccountStore, ApiError, FixedCommitmentState, getErrorMessage(), useFixedCommitmentStore, IFixedCommitment, IFixedCommitmentPayload, FixedCommitmentService (+12 more)

### Community 53 - "Community 53"
Cohesion: 0.13
Nodes (18): DashboardSummaryDto, DashboardTransactionReadModel, TransactionType, AccountDetails(), AccountDetailsProps, getAccountTypeLabel(), currencyFormatter, formatCurrency() (+10 more)

### Community 54 - "Community 54"
Cohesion: 0.22
Nodes (8): OnboardingOrchestrator, CategoryInitializationStatus, Completed, InProgress, NotRequired, Pending, RetryableFailure, OnboardingOrchestratorTests

### Community 55 - "Community 55"
Cohesion: 0.14
Nodes (13): Probe(), useBudgetRadarReadQuery(), useDashboardHomeQuery(), Probe(), useDashboardMonthlyReportQuery(), DashboardPage(), mocks, renderPage() (+5 more)

### Community 56 - "Community 56"
Cohesion: 0.14
Nodes (13): ApiError, CategoryState, getErrorMessage(), useCategoryStore, ICategory, ICategoryPayload, AuthRepository, LoginResult (+5 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (21): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+13 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (14): Goal, CompletedDate, CreatedAtUtc, CurrentAmount, GoalType, Id, Name, Note (+6 more)

### Community 59 - "Community 59"
Cohesion: 0.15
Nodes (14): ACCOUNT_ICON_OPTIONS, ACCOUNT_ICON_REGISTRY, AccountIconAccountType, getDefaultAccountIconKey(), isAccountIconKey(), resolveAccountIconKey(), useAccountEditDetailsQuery(), AccountFormModal() (+6 more)

### Community 60 - "Community 60"
Cohesion: 0.22
Nodes (3): BudgetExpenseSummary, BudgetRadarServiceTests, TestDataFactory

### Community 61 - "Community 61"
Cohesion: 0.18
Nodes (10): ReportDateRange, EndDate, RangeType, StartDate, ReportRangeType, HalfYear, Month, Week (+2 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (3): LifeDashboard.Application.Features.V4.Validation, SupportedAccountIconKeyAttribute, AccountIconKeys

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (15): AppDbContext, Categories, OrderItems, Orders, Products, Category, Id, Name (+7 more)

### Community 64 - "Community 64"
Cohesion: 0.18
Nodes (8): BaseSpecification, Criteria, Includes, IncludeStrings, OrderBy, OrderByDescending, Skip, Take

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (17): BudgetSnapshot, AsOfDate, DailySafeLimit, FixedCommitmentTotal, GoalPurchaseCount, GoalPurchaseExpenseTotal, PayrollPeriodMonth, PeriodEndDate (+9 more)

### Community 66 - "Community 66"
Cohesion: 0.20
Nodes (11): ApiError, getErrorMessage(), ReportState, useReportStore, CategoryBreakdown, MonthlyReport, ReportService, CategoryBreakdownChart() (+3 more)

### Community 67 - "Community 67"
Cohesion: 0.20
Nodes (5): MeAssetsController, MeAccountItemDto, MeAssetsDto, MeAccountProjection, MeAssetsProjection

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 69 - "Community 69"
Cohesion: 0.13
Nodes (15): ASPNETCORE_ENVIRONMENT, applicationUrl, commandName, dotnetRunMessages, environmentVariables, launchBrowser, applicationUrl, commandName (+7 more)

### Community 70 - "Community 70"
Cohesion: 0.30
Nodes (5): AccumulatedDailyBudgetStrategy, DailyBudgetContext, DailyBudgetResult, IDailyBudgetStrategy, DailyBudgetStrategyTests

### Community 71 - "Community 71"
Cohesion: 0.22
Nodes (8): primaryTabs, SettingsModal, SettingState, useSettingStore, IApiResponse, ISystemSetting, SettingRepository, SystemSettingPage()

### Community 72 - "Community 72"
Cohesion: 0.18
Nodes (3): LifeDashboard.Application.Features.Dashboard.Interfaces, LifeDashboard.Application.Features.Dashboard.Queries, LifeDashboard.Application.Features.Dashboard.Models

### Community 73 - "Community 73"
Cohesion: 0.22
Nodes (4): CategoryTemplate, CategoryTemplateProvider, ICategoryTemplateProvider, CategoryTemplateProviderTests

### Community 74 - "Community 74"
Cohesion: 0.25
Nodes (4): Program, DashboardSummaryReadDto, DashboardControllerApiTests, DashboardSummaryApiTests

### Community 76 - "Community 76"
Cohesion: 0.22
Nodes (8): ApiError, BudgetRadarState, getErrorMessage(), useBudgetRadarStore, RadarStateDto, BudgetRadarService, BudgetRadarSummaryProps, mockRadarVisual

### Community 77 - "Community 77"
Cohesion: 0.28
Nodes (10): TransactionState, useTransactionStore, ICreateTransactionPayload, ITransaction, TransactionRepository, isValidDateOnly(), TransactionBottomSheet(), getApiErrorMessage() (+2 more)

### Community 78 - "Community 78"
Cohesion: 0.25
Nodes (12): categoryTranslationKeys, mapAccountSummary(), mapAccountType(), mapBudgetRadar(), mapDashboardData(), mapGoalProgress(), mapTransaction(), mapTransactionType() (+4 more)

### Community 79 - "Community 79"
Cohesion: 0.25
Nodes (8): BottomNavigation(), navigationItems, AccountList(), AssetOverview(), BudgetView(), GoalView(), MePage(), PlanPage()

### Community 80 - "Community 80"
Cohesion: 0.15
Nodes (9): DashboardAccountsPreview(), DashboardAccountsPreviewItem, DashboardAccountsPreviewProps, DashboardRecentTransactions(), DashboardRecentTransactionsProps, DashboardRecentTransactionsStatus, DashboardRecentTransactionViewModel, accounts (+1 more)

### Community 81 - "Community 81"
Cohesion: 0.14
Nodes (7): YourNamespace.Application.Services, CreateProductRequestValidator, ProductServiceOptions, CacheDuration, DefaultPageSize, EnableEnrichment, MaxPageSize

### Community 82 - "Community 82"
Cohesion: 0.14
Nodes (12): CreateFixedCommitmentDto, CommitmentType, DueDay, EndMonth, MonthlyAmount, Name, StartMonth, CommitmentType (+4 more)

### Community 83 - "Community 83"
Cohesion: 0.29
Nodes (5): GoalPurchaseAggregate, BudgetRadarReadModel, FixedCommitmentDetailReadModel, BudgetRadarAssembler, BudgetRadarAssemblerTests

### Community 84 - "Community 84"
Cohesion: 0.32
Nodes (5): TransferCoreResult, AccountDebitService, IAccountDebitService, TransferCore, TransferCoreTests

### Community 85 - "Community 85"
Cohesion: 0.15
Nodes (12): CreateCategoryDto, BucketType, Icon, Name, SupportsExpense, SupportsIncome, UpdateCategoryDto, BucketType (+4 more)

### Community 87 - "Community 87"
Cohesion: 0.15
Nodes (11): DailyExpenseDto, Amount, Date, MonthlyReportDto, Balance, Categories, DailyExpenses, Month (+3 more)

### Community 88 - "Community 88"
Cohesion: 0.17
Nodes (11): CreateGoalDto, GoalType, Name, Note, TargetAmount, TargetMonth, Tier, GoalTier (+3 more)

### Community 89 - "Community 89"
Cohesion: 0.32
Nodes (3): IUserOnboardingRepository, UserOnboardingRepository, UserOnboardingRepositoryTests

### Community 90 - "Community 90"
Cohesion: 0.29
Nodes (8): mapAccountApiItem(), mapAccountsApiResponse(), mapAccountType(), accountsMockResponse, AccountApiItemDto, AccountApiType, AccountsApiResponseDto, AccountsViewModel

### Community 91 - "Community 91"
Cohesion: 0.21
Nodes (9): DashboardInsightCategoryViewModel, DashboardInsights(), DashboardInsightsProps, DashboardInsightsStatus, mocks, render(), renderInsights(), report (+1 more)

### Community 92 - "Community 92"
Cohesion: 0.40
Nodes (3): CategoryTemplateCopyService, ICategoryTemplateCopyService, CategoryTemplateCopyServiceTests

### Community 93 - "Community 93"
Cohesion: 0.20
Nodes (6): IUnitOfWork, Orders, Products, UnitOfWork, Orders, Products

### Community 94 - "Community 94"
Cohesion: 0.27
Nodes (4): IDashboardCalendarReader, CalendarDaySummaryProjection, DashboardCalendarMonthProjection, DashboardCalendarReader

### Community 95 - "Community 95"
Cohesion: 0.25
Nodes (6): GoalDepositRequest, Amount, FromAccountId, Note, ToAccountId, GoalDepositApiTests

### Community 96 - "Community 96"
Cohesion: 0.18
Nodes (10): UpdateGoalDto, GoalType, Name, Note, TargetAmount, TargetMonth, Tier, GoalType (+2 more)

### Community 97 - "Community 97"
Cohesion: 0.18
Nodes (11): dependencies, axios@^1.20.0, react@^19.2.8, react-dom@^19.2.8, react-i18next@^18.0.2, react-router-dom@^7.18.5, recharts@^3.10.1, @tanstack/react-query@^5.108.4 (+3 more)

### Community 98 - "Community 98"
Cohesion: 0.24
Nodes (8): DashboardGoalPreviewItem, DashboardGoalsPreview(), DashboardGoalsPreviewProps, DashboardGoalsPreviewStatus, goals, mocks, render(), renderPreview()

### Community 100 - "Community 100"
Cohesion: 0.20
Nodes (3): YourNamespace.Infrastructure.Data, ProductConfiguration, ProductsByCategorySpec

### Community 103 - "Community 103"
Cohesion: 0.22
Nodes (8): CreateTransactionDto, AccountId, Amount, CategoryId, Description, ToAccountId, TransactionDate, Type

### Community 104 - "Community 104"
Cohesion: 0.22
Nodes (8): DashboardSummaryDto, Accounts, Budget, Goals, MonthlyExpense, MonthlyIncome, RecentTransactions, TotalAssets

### Community 105 - "Community 105"
Cohesion: 0.22
Nodes (9): FixedCommitmentSummaryDto, Items, Month, TotalAmount, FixedCommitmentSummaryItemDto, Amount, DueDay, Id (+1 more)

### Community 106 - "Community 106"
Cohesion: 0.22
Nodes (8): RadarStateDto, DailySafeLimit, RemainingDays, RemainingLivingBudget, TodayRemaining, TodaySpent, TotalLivingBudget, UncategorizedExpenseAmount

### Community 107 - "Community 107"
Cohesion: 0.22
Nodes (6): BucketType, Entertainment, Investment, Living, Responsibility, Savings

### Community 109 - "Community 109"
Cohesion: 0.31
Nodes (6): DashboardHero(), DashboardHeroProps, homeData, mocks, render(), renderHero()

### Community 110 - "Community 110"
Cohesion: 0.33
Nodes (6): DashboardQuickActions(), DashboardQuickActionsProps, DashboardQuickActionViewModel, actions, LocationDisplay(), render()

### Community 111 - "Community 111"
Cohesion: 0.25
Nodes (8): ISpecification, Criteria, Includes, IncludeStrings, OrderBy, OrderByDescending, Skip, Take

### Community 112 - "Community 112"
Cohesion: 0.25
Nodes (8): OrderItem, Id, Order, OrderId, Product, ProductId, Quantity, UnitPrice

### Community 113 - "Community 113"
Cohesion: 0.25
Nodes (8): PagedResult, HasNextPage, HasPreviousPage, Items, Page, PageSize, TotalCount, TotalPages

### Community 114 - "Community 114"
Cohesion: 0.25
Nodes (8): UpdateFixedCommitmentDto, CommitmentType, DueDay, DueDayWasSpecified, EndMonth, MonthlyAmount, Name, StartMonth

### Community 116 - "Community 116"
Cohesion: 0.36
Nodes (5): DashboardBudgetPreview(), DashboardBudgetPreviewData, DashboardBudgetPreviewProps, previewData, render()

### Community 117 - "Community 117"
Cohesion: 0.29
Nodes (4): DashboardSummaryCards(), DashboardSummaryCardsProps, DashboardSummaryCardViewModel, mocks

### Community 118 - "Community 118"
Cohesion: 0.29
Nodes (7): CategoryBreakdownDto, BucketType, CategoryId, CategoryName, Expense, Income, TransactionCount

### Community 120 - "Community 120"
Cohesion: 0.47
Nodes (3): mockGoalFundingSummary, formatAmount(), GoalSummary()

### Community 121 - "Community 121"
Cohesion: 0.53
Nodes (4): categories, ExpenseCategory, getExpenseCategoriesByAmount(), getLeadingExpenseCategory()

### Community 122 - "Community 122"
Cohesion: 0.33
Nodes (5): compilerOptions, jsx, paths, files, references

### Community 123 - "Community 123"
Cohesion: 0.50
Nodes (3): GoalStatus, Active, Completed

## Knowledge Gaps
- **409 isolated node(s):** `Entertainment`, `Investment`, `Living`, `Payday`, `Savings` (+404 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 929 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 18` to `Community 2`, `Community 4`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 19`, `Community 21`, `Community 24`, `Community 26`, `Community 28`, `Community 29`, `Community 30`, `Community 33`, `Community 41`, `Community 43`, `Community 45`, `Community 48`, `Community 52`, `Community 53`, `Community 55`, `Community 56`, `Community 59`, `Community 66`, `Community 71`, `Community 77`, `Community 80`, `Community 91`, `Community 97`, `Community 98`, `Community 109`, `Community 110`, `Community 116`, `Community 117`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `Entertainment`, `Investment`, `Living` to the rest of the system?**
  _409 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.04535398230088496 - nodes in this community are weakly interconnected._
- **Why does `Transaction` connect `Community 10` to `Community 0`, `Community 34`, `Community 3`, `Community 35`, `Community 37`, `Community 6`, `Community 102`, `Community 8`, `Community 108`, `Community 12`, `Community 17`, `Community 84`, `Community 20`, `Community 22`, `Community 58`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03907577302072715 - nodes in this community are weakly interconnected._
- **Why does `LifeDashboardDbContext` connect `Community 8` to `Community 0`, `Community 1`, `Community 3`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 17`, `Community 20`, `Community 22`, `Community 25`, `Community 31`, `Community 34`, `Community 36`, `Community 40`, `Community 42`, `Community 47`, `Community 49`, `Community 51`, `Community 58`, `Community 63`, `Community 74`, `Community 89`, `Community 94`, `Community 95`, `Community 102`, `Community 108`, `Community 115`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.05219538000352671 - nodes in this community are weakly interconnected._