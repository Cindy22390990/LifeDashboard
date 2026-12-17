# GitHub Upload Audit

## Summary

總檔案數：579

目前以 `git status --short --untracked-files=all` 盤點，579 筆皆為
untracked (`??`)；目前沒有已修改或已刪除的 tracked file 出現在本次結果中。

依副檔名與路徑規則分類：

| 分類 | 檔案數 |
|---|---:|
| Upload Candidates | 162 |
| Exclude Candidates | 413 |
| Review Needed | 4 |

主要路徑分布：

| 路徑 | 狀態筆數 |
|---|---:|
| `graphify-out/` | 357 |
| `docs/` | 56 |
| `LifeDashboard.Web/` | 137 |
| `.github/` | 2 |
| `LifeDashboard.Api/` | 1 |
| `LifeDashboard.Application/` | 12 |
| `LifeDashboard.Domain/` | 1 |
| `LifeDashboard.Infrastructure/` | 7 |
| `LifeDashboard.Tests/` | 6 |

副檔名分布：

| 副檔名 | 筆數 |
|---|---:|
| `.json` | 354 |
| `.tsx` | 63 |
| `.ts` | 54 |
| `.md` | 61 |
| `.cs` | 27 |
| `.css` | 18 |
| `.html` | 1 |
| `.graphify_root` | 1 |

## Upload Candidates

需要 git add 的檔案數量：162

這一組包含版本控制所需的主要程式與專案資產：

- C# 程式：27 個 `.cs`
- Frontend TypeScript/JavaScript：約 117 個 `.ts`/`.tsx`/`.jsx`/`.js`
- Frontend CSS：18 個 `.css`
- EF Core migrations：
  - `LifeDashboard.Infrastructure/Migrations/20261208032847_AddAccountIconKey.Designer.cs`
  - `LifeDashboard.Infrastructure/Migrations/20261208032847_AddAccountIconKey.cs`
  - `LifeDashboard.Infrastructure/Migrations/20261209081727_AddGoalTargetMonth.Designer.cs`
  - `LifeDashboard.Infrastructure/Migrations/20261209081727_AddGoalTargetMonth.cs`
  - `LifeDashboard.Infrastructure/Migrations/20261209083716_AddFixedCommitmentDueDay.Designer.cs`
  - `LifeDashboard.Infrastructure/Migrations/20261209083716_AddFixedCommitmentDueDay.cs`
- 其他應用程式資產中符合 `.csproj`、`.sln`、`.tsx`、`.ts`、`.jsx`、
  `.js`、`.css`、`.scss`、`.html`、Vite/專案設定檔規則的候選。

目前 status 沒有列出未追蹤的 `package.json`、`package-lock.json`、
`pnpm-lock.yaml` 或 Vite config，代表這些檔案已在 repository 中受追蹤，
或沒有新增版本變更。上傳前應仍確認它們存在於 repository 中，不應
在盤點時自行修改或加入。

測試程式與測試檔也屬於需要人工保留的產品程式範圍；本次分類將
`LifeDashboard.Tests/` 下符合 `.cs` 的檔案列為 Upload Candidates。

建議檢查以下核心來源：

- `LifeDashboard.Api/`
- `LifeDashboard.Application/`
- `LifeDashboard.Domain/`
- `LifeDashboard.Infrastructure/`
- `LifeDashboard.Tests/`
- `LifeDashboard.Web/src/`

## Exclude Candidates

建議加入 `.gitignore` 的檔案：413

### 文件與 AI 紀錄

- `docs/**/*.md`：56 筆目前在文件路徑下，其中包含：
  - Architecture/ADR/feature 文件
  - Asset Trend 文件
  - Budget 文件
  - Repository 管理或審查文件
- `docs/AI_HISTORY/**`：建議排除；此類檔案包含 AI 工作報告、索引與
  session handoff。

本次若要保留專案既有的意圖規格，不應全部依副檔名排除；至少應先區分
產品規格、開發者維護文件與 AI/暫時性紀錄。此盤點僅建議排除，不代表
已修改 `.gitignore`。

### Graphify 輸出

- `graphify-out/**`：357 筆
- 354 個 `.json`
- 1 個 `GRAPH_REPORT.md`
- 1 個 `graph.html`
- 1 個 `.graphify_root`

全部建議排除或至少排除 cache/中介產物。

### Build、依賴與暫存

目前 status 中沒有展開的 `bin/`、`obj/`、`node_modules/` 或 `dist/`
候選，可能是已存在 `.gitignore` 規則或檔案尚未產生。

仍應保留 `.gitignore` 規則覆蓋：

- `**/bin/`
- `**/obj/`
- `node_modules/`
- `dist/`
- `.vite/`
- `.vs/`
- `*.log`
- `*.tmp`
- `*.temp`
- `*.bak`
- `*.cache`
- `*.db`
- `*.sqlite`
- `*.sqlite3`

## Review Needed

需要人工確認的檔案：4

目前明確需要人工確認：

1. `.github/copilot-instructions.md`
   - 若屬於團隊可共享的 GitHub Copilot repository instructions，可保留。
   - 若含個人偏好、敏感環境資訊或不可重現設定，應移除或重寫。

2. `.github/skills/ai-history/SKILL.md`
   - 屬於 AI 工作流程設定。
   - 可保留作為團隊共享 Skill；若目標是排除 AI 紀錄與工具設定，則不上傳。

3. `LifeDashboard.Web/src/presentation/pages/dashboard-v4/dashboard/README.md`
   - 人工確認是否為產品開發文件或應排除的暫時說明。

4. `LifeDashboard.Web/src/presentation/pages/dashboard-v4/reports/README.md`
   - 人工確認是否為可共享的 Feature 文件或與報告工作相關的暫存說明。

另外需人工確認：

- 設定檔與 JSON/YAML
- `.env` 或 `.env.*`
- `appsettings.Development.json`
- `appsettings.json`
- `launchSettings.json`
- `vite`/TypeScript/ESLint 設定
- 未知副檔名或無副檔名檔案

本次狀態中沒有未追蹤的 `appsettings*.json`、未追蹤的 `.env`，
或明顯的 secret/config candidate。若這些檔案未出現在 status，是因為
已受追蹤或已被 `.gitignore` 排除，仍應在上傳前檢查內容與 Git tracked 狀態。

## Risk

### 可能漏上傳

- 579 筆目前主要是新增檔案；若只依這次分類將已有 tracked modifications
  當作完整工作提交，可能漏掉未來又被修改的 tracked 檔案。
- `LifeDashboard.Tests/` 不應因為「測試」而全部排除；測試原始碼是版本
  控制候選。
- EF Core migrations 有 6 個目前未追蹤檔案，其中包含 `.cs` 與
  `.Designer.cs`，應成套保留。
- `package.json`、`package-lock.json`、project/solution 檔不在此次未追蹤
  結果中，應確認它們已存在且無需額外處理。

### 可能誤上傳

- `docs/AI_HISTORY/`、其他 `docs/**/*.md` 與 `graphify-out/` 有大量候選，
  若直接使用全量 `git add`，會一次納入文件與生成資料。
- `.github/` 下的 Copilot instructions/skill 不應因原則上是設定檔就隨意
  上傳或排除；需確認是否包含環境或個人敏感資訊。
- `graphify-out/cache/` 中 354 個 JSON cache/graph 產物可能含可重建資料，
  不宜上傳。
- `LifeDashboard.Web/src/presentation/pages/dashboard-v4/reports/README.md`
  與 Dashboard README 可能是合法 Feature 文件，也可能是暫存說明，需人工確認。
- 未追蹌 JSON 若直接納入，可能包含 secret、個人資料、資料庫連線字串或
  Graphify/IDE cache。

### 建議的人工決策順序

1. 確認 `docs/` 中哪些為可公開規格，哪些應排除。
2. 確認 `.github/` 與 AI History 是否屬於團隊共享工具。
3. 確認 `appsettings`、secret、環境變數與 JSON 設定是否存在且安全。
4. 確認 migrations 與測試原始碼成套保留。
5. 確認 `graphify-out/`、cache、dist、node_modules、bin、obj 已排除。

本盤點未執行 `git add`、commit、push、build 或 test，也未建立或修改
`.gitignore`。
