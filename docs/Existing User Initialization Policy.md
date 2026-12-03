# Existing User Initialization Policy

## Purpose

This policy defines how Category Template initialization applies to Users that existed when `UserOnboarding` and Template copy initialization were introduced.

It follows:

- [Category Initialization Persistence Decision.md](./Category%20Initialization%20Persistence%20Decision.md)
- [Category Initialization Domain Model Design.md](./Category%20Initialization%20Domain%20Model%20Design.md)
- [Category Initialization Coordinator Design.md](./Category%20Initialization%20Coordinator%20Design.md)
- [Category Template Source Tracking Design.md](./Category%20Template%20Source%20Tracking%20Design.md)
- [Category Template Source Key Decision.md](./Category%20Template%20Source%20Key%20Decision.md)
- [Category Template Copy Flow Design.md](./Category%20Template%20Copy%20Flow%20Design.md)

The static catalog remains application-managed. Only `FOOD`, `TRANSPORT`, and `ENTERTAINMENT` are approved for automatic copy. `SHOPPING` and `SALARY` remain unresolved and are not provisioned.

## 1. Existing User Definition

An Existing User is a User that was created before the Category Template initialization rollout and was not created by the post-rollout first-login flow.

For policy purposes, inspect:

- `User.Id`
- `User.CreatedAt`
- presence of `UserOnboarding`
- existing `Category` rows owned by the User
- existing Transaction data referencing those Categories
- presence of `Category.SourceTemplateKey`

The following cases require explicit handling:

| Case | Handling |
|---|---|
| Existing User has no `UserOnboarding` row | Assign `NotRequired` during rollout or repair at first login when the User is confirmed to belong to the legacy cohort. |
| Existing User has `NotRequired` | Do not automatically create Template Categories. Preserve the status unless the User explicitly opts into an initialization feature later. |
| Existing User has existing Categories | Leave them intact. Do not infer SourceTemplateKey or Template origin from names. |
| Existing User has Transactions | Do not delete, reassign, or rewrite Categories as part of initialization. |
| Existing User has no Categories | Still remain `NotRequired` under the default legacy policy; absence of data is not evidence that automatic defaults are wanted. |

An existing Custom Category with the same name as `FOOD`, `TRANSPORT`, or `ENTERTAINMENT` is not a Template copy. Its `SourceTemplateKey` is null.

## 2. Initialization Strategy Options

### Option A — Migration backfill `UserOnboarding`

During rollout migration, create `UserOnboarding` rows for all existing Users with:

- `CategoryInitializationStatus = NotRequired`
- `CategoryCatalogVersion = null`
- no automatic Category copy

**Advantages**

- Establishes an explicit, queryable legacy cohort state.
- Prevents a later login or retry from accidentally treating existing Users as new.
- Avoids modifying existing Categories or Transactions.
- Keeps migration behavior deterministic.

**Disadvantages**

- Requires a migration and an existing-User rollout rule.
- It must distinguish legacy Users from Users created during the migration window.
- It does not provide an opt-in initialization experience.

**Migration impact**

One migration adds `UserOnboardings` rows for existing Users. It does not add Category rows or backfill `SourceTemplateKey`.

**User experience**

Existing Users enter normally and see only their existing Categories.

**Maintenance cost**

Low: the status is explicit and future login logic can ignore `NotRequired` Users.

### Option B — Create `UserOnboarding` at first login

Do not backfill. On authenticated login, if no row exists, classify the User and create one:

- Legacy User: `NotRequired`
- Post-rollout new User: `InProgress` or the appropriate pending state, then run the Coordinator

**Advantages**

- Avoids a migration that writes thousands of onboarding rows.
- Allows rollout cohort detection through server-side identity and `User.CreatedAt`.
- A first-login recovery can repair missing state.

**Disadvantages**

- Missing-row behavior depends on a rollout cutoff or cohort marker.
- Concurrent login/retry requests need one-row uniqueness and safe creation.
- Migration and runtime logic must agree on what an absent row means.
- The logic can delay initialization or be inconsistent until every new User logs in.

**Migration impact**

No onboarding-table backfill migration is required if it can be added without migration. However, a migration for the `UserOnboarding` table itself may still be necessary, and SourceTemplateKey migration/uniqueness may be required separately.

**User experience**

Legacy Users remain unchanged; new Users can start onboarding on first login.

**Maintenance cost**

Medium: rollout-cohort detection and concurrent missing-row repair must be retained.

### Option C — Never initialize Existing Users

Leave existing Users entirely outside initialization. Only post-rollout new Users receive defaults.

**Advantages**

- Lowest risk to existing Transactions and Categories.
- No automatic data changes or UX surprises.
- Reuses the existing-User data exactly as it is.

**Disadvantages**

- Existing Users with no Categories receive no onboarding choice unless an opt-in feature exists later.
- An implementation may leave missing `UserOnboarding` rows ambiguous.
- Product expectations for “all Users receive defaults” may be inconsistent.

**Migration impact**

No onboarding backfill is required, but `UserOnboarding` should still represent post-rollout new Users if the feature persists.

**User experience**

Existing Users continue unchanged.

**Maintenance cost**

Low to medium: less migration work, but missing-row semantics still need an explicit branch.

### Recommended Strategy

Use **Option A for rollout, with a first-login safety repair for missing rows**:

- Migration seeds existing Users as `NotRequired`.
- New post-rollout Users have no row until the first authenticated onboarding call.
- Missing rows are repaired safely at login:
  - confirmed legacy/pre-rollout User: create `NotRequired`;
  - confirmed post-rollout/new User: create `InProgress` and run initialization.
- Do not use Category names to classify any existing User.

This separates rollout data migration from runtime recovery while preventing first-login logic from initializing legacy accounts.

## 3. `NotRequired` Status Decision

### Decision

Keep `CategoryInitializationStatus.NotRequired`, but only for a verified legacy or excluded cohort.

`NotRequired` means:

- This User is outside automatic initial default provisioning.
- No automatic copy is owed for this User.
- This status is not permission to skip onboarding for a new User.
- It does not mark existing Categories as default or set `SourceTemplateKey`.

It must not mean “the migration could not decide,” “the user ignored onboarding,” or “the user was asked and skipped.” Initial setup for new Users is not skippable.

It is accepted only because it represents a real rollout cohort and an explicit policy boundary. It is not retained merely to make migration convenient.

If the product later decides that every User must receive or explicitly opt into defaults, `NotRequired` may be migrated to a separate opt-in workflow or a state such as a pending explicit setup. A missing row must not be silently interpreted as `NotRequired`.

## 4. Missing `UserOnboarding` Behavior

At login, the Coordinator must classify a missing row instead of guessing from Categories or names.

### Option comparison

| Missing-row action | Assessment |
|---|---|
| Create `Pending` | Suitable for post-rollout Users only. Dangerous for legacy Users unless the rollout cohort is known. |
| Create `Completed` | Incorrect unless initialization was actually executed successfully. It would prevent necessary copies and falsely represent state. |
| Create `NotRequired` | Suitable for verified legacy/pre-rollout Users. It preserves existing data and prevents surprise copies. |
| Return an error | Too disruptive for missing-row repair; it can block authentication and hide a recoverable state issue. |

### Recommended behavior

1. Do not infer initialization from existing Categories or Transactions.
2. Classify the User using persisted rollout information such as `User.CreatedAt` and the known rollout migration cutoff.
3. If the User is confirmed legacy/pre-rollout:
   - create `NotRequired`;
   - set no `CategoryCatalogVersion`;
   - do not call Copy Service.
4. If the User is confirmed post-rollout:
   - create `InProgress`;
   - pin the current approved static Catalog version;
   - call the Copy Service.
5. If rollout cohort cannot be established safely:
   - do not copy anything;
   - create or leave a transient `RetryableFailure`/review state only if persistence supports it;
   - make the decision deterministically retryable rather than silently initializing.

This policy does not directly modify `AuthService`. Missing-row repair occurs in the authenticated onboarding/Coordinator flow.

## 5. Existing Categories

Existing Users do not receive automatic Template Categories under the default policy.

The policy is:

- Do not supplement missing Template Categories.
- Do not map existing Categories to Templates.
- Do not rename or update existing Categories.
- Do not add `SourceTemplateKey` by name or icon comparison.
- Do not recreate a deleted template copy.

The reasons:

- `SourceTemplateKey` is nullable and is written only when the server creates a Category from a Template.
- Existing Categories are intentionally left unlinked.
- A same-name custom Category may be unrelated to `FOOD`, `TRANSPORT`, or `ENTERTAINMENT`.
- A user may have renamed a Category, so matching the Template name would be unreliable.
- A user may have deleted a default or an unrelated Category, so a retry must not recreate it.

A later explicit opt-in may offer a preview of missing approved Templates and let the User choose to copy them. That flow must:

- copy only approved keys;
- preserve existing Categories;
- write `SourceTemplateKey` only to new copies;
- use the Copy Service's source-key idempotency;
- not merge or overwrite same-name custom Categories.

## 6. Rollback Strategy

If Category initialization must be disabled after rollout:

### UserOnboarding

- For `Completed` Users: leave rows and copied Categories intact. Do not reset completed state merely because a feature is temporarily disabled.
- For `InProgress`/`RetryableFailure` Users: leave the pinned catalog version and retry state. Pausing initialization should not mark them `Completed`.
- For `NotRequired` Users: leave their legacy state unchanged.
- If a deployment is rolled back and reapplied later, missing rows should be repaired by the first-login policy above.

No rollout rollback should rewrite historical status as `NotRequired` for Users that already reached `Completed`, because that destroys audit and retry semantics.

### Categories

- Do not delete automatically copied Categories during feature rollback.
- Do not remove or clear `SourceTemplateKey` for existing copies.
- Keep existing Transactions and Category references intact.
- Do not start a cleanup migration that infers custom versus Template Categories.

### SourceTemplateKey

- Keep the nullable column and existing source values unless the entire SourceTemplateKey feature is explicitly removed.
- Removing the column would alter persistence only after a separate migration and should not be part of temporary feature rollback.
- Existing Categories that were not copied remain `null`.

### Existing User impact

Legacy/existing Users continue seeing their existing Categories. No new defaults appear or disappear because of feature rollback. Users with completed or partially initialized data keep exactly the Categories already created.

## 7. Final Decision

- Existing Users are not automatically initialized with Template defaults.
- Existing Users are backfilled to `NotRequired` when rollout migration creates `UserOnboarding`.
- `NotRequired` is retained as a meaningful legacy/pre-rollout cohort status, not a user skip state.
- Missing `UserOnboarding` rows are repaired by the authenticated first-login flow:
  - legacy Users become `NotRequired`;
  - post-rollout/new Users start `InProgress`;
  - uncertain users are not initialized and should enter a retryable review state.
- Existing Categories are left intact and remain `SourceTemplateKey = null` unless independently known to be copied by the server.
- No name-based Template detection is allowed.
- Migration should seed existing Users but must not create Categories or infer sources.
- Temporary rollback preserves onboarding and Category state; it does not delete copies or source keys.

## 8. Future Migration Impact

### BucketType 解耦

若未來將 `BucketType` 從 `Category` 解耦：

- Existing Category 的 BucketType 資料不得在此 policy 中被猜測或重算。
- Bucket assignment migration 必須區分資料回填、使用者選擇與純收入分類。
- Existing User 不因解耦而重新執行 Category Template Copy Service。
- `SourceTemplateKey` 保持來源追蹤，不承擔 Budget Assignment 語意。
- 若採新的 Budget assignment model，僅需對 Template copy 或其他初始化資料建立相容 mapping，不應重建 Existing User 的 Category。

需要的 Migration 類型：

- 新增 optional Budget assignment / Category budget setting 資料。
- 將已存在 Category 的 Budget Assignment 擇期回填或維持 legacy-compatible 欄位。
- 協調 Budget、Radar 與 Transaction 的讀取流程。
- 不需要僅為此 feature 重新建立 `UserOnboarding.Completed` 使用者。

### Template Version

Template 的顯示名稱、圖示或用途變更，不應套用到既有 User Category。

若未來推出新 Catalog:

- `CategoryCatalogVersion` 記錄完成或嘗試中的初始化版本。
- 穩定 `TemplateKey` 不重用。
- Existing User 不會因版本變更自動補建或更新分類。
- 若產品允許補建新 Template，應另開可選的 upgrade/opt-in 流程。
- `NotRequired` Existing User 是否參與後續 opt-in，由產品另行決定，不由普通初始化自動轉為參與。

需要的 Migration 類型：

- 新增或更新 static catalog version 常數，不一定需要 DB migration。
- 若需要持久化新 Template catalog，新增 `CategoryTemplates` 與唯一 Key。
- 不回填既有 Category 的來源。
- 若建立新版本到既有 User，需要另有 Migration/command 記錄哪些 User 已被提示或已選擇。

### 新增 Template

新增 `SHOPPING`、`SALARY` 或未來 Template 時：

- Existing User 不會因新增項目而重新跑完整 Copy Service。
- 新 Template 不可透過既有完成紀錄被自動推論為已建立或已刪除。
- 若要提供給 Existing User，應顯示為可選的 preview/copy action。
- Copy Service 必須仍由 `TemplateKey` 判定重複；不得依名稱比對。
- 若 Template 沒有有效 `BucketType`，在當前相容架構下不得建立。

需要的 Migration 類型：

- 通常不需要為新增 static Template 修改資料庫。
- 若採 database-backed catalog，新增 Template seed/migration。
- 若提供 Existing User opt-in，需要新增使用者選擇／送出狀態或 per-template ledger；這不是自動重新初始化。

### Existing User 重新初始化

Future migration 不應透過以下方式將 Existing User 設為需要初始化：

- 依 Category 名稱推斷模板來源。
- 將所有缺少三個預設分類的 User 都視為應補建。
- 抹除既有 `UserOnboarding.Completed/NotRequired` 紀錄。

只有明確的 opt-in 或全新的初始化版本工作，才需要新的 User-level state transition。

# 已確認決策

1. Existing User 不會自動建立預設 Category，也不會在登入或部署時重新跑 Copy Service。
2. Migration 預期建立或補齊 `UserOnboarding`，但只將既有 User 標記為 `NotRequired`，不建立 Template Category。
3. `NotRequired` 代表 Verified legacy/pre-rollout cohort，不代表使用者跳過，也不代表初始化失敗。
4. 缺少 `UserOnboarding` 時先依 rollout cohort 修復，不直接建立 Category。
5. Existing Category 全部保留，`SourceTemplateKey` 不可藉由名稱、圖示或其他欄位推論。
6. User 手動名稱已改或分類已刪時，不得重建或補分類。
7. Feature rollback 不刪除已建立的 Category、SourceTemplateKey 或 UserOnboarding 狀態。
8. 新 Template 及 Catalog 版本變更不是 Existing User 的自動重新初始化事件。

# 尚未決策事項

1. Rollout cutoff 與實際 Existing User 判定欄位。
2. Missing-record 狀態是否需要持久化 retryable review；目前僅決定不可自動複製。
3. Soft delete vs physical delete 是否採用；此決定直接影響 deleted default 是否可能重新建立。
4. 是否提供 Existing User 的 Template opt-in/onboarding；尚未確認 UX 或 API。
5. `DefaultCatalogVersion` 的具體格式與 static catalog retention policy。
6. 未來 BucketType 解耦的資料回填細則與 Budget assignment 契約。

# 建議後續 Task

1. 定義 rollout cutoff 和 Existing/New User 分流規則。
2. 實作 `UserOnboarding` migration 與 Existing User `NotRequired` 回填。
3. 實作缺少 record 的登入修復協調流程，不接入 AuthService 帳號建立。
4. 在 Copy Service／Category query 使用者層加入 SourceTemplateKey 去重與 deleted state 支援。
5. 若需要 Existing User opt-in，另行設計預覽、選擇、copy 與確認 API／Frontend Task。
6. 若未來啟用 Template Database Catalog、BucketType 解耦或 Catalog 版本升級，另建立專屬 migration 與版本升級流程。
