# Category Template BucketType Decision

## Purpose

Decide which static Category Templates are safe to offer as default categories while `Category.BucketType` remains required. This is a product/data compatibility decision only; no code, API, database, or migration changes are made here.

## 1. Current Template Catalog

The current [CategoryTemplateProvider](../LifeDashboard.Application/CategoryTemplates/CategoryTemplateProvider.cs) returns five templates. The existing [BucketType enum](../LifeDashboard.Domain/Enums/BucketType.cs) has no `None` or unassigned value.

| Template | SupportsExpense | SupportsIncome | Current BucketType |
|---|---:|---:|---|
| `FOOD` — 餐飲 | true | false | `Living` |
| `TRANSPORT` — 交通 | true | false | `Living` |
| `SHOPPING` — 購物 | true | false | Unresolved (`null`, TODO) |
| `ENTERTAINMENT` — 娛樂 | true | false | `Entertainment` |
| `SALARY` — 薪資 | false | true | Unresolved (`null`, TODO) |

`Category.BucketType` is currently required by the Entity, Create DTO, and database. Category creation therefore cannot use an unresolved template until a valid value is decided. Existing Budget, Radar, and reporting code also reads this field.

## 2. Mapping Safety

### FOOD → `Living`

Reasonably safe for a general dining/food expense template. It represents ordinary living expenditure and uses an existing enum value. If the product intends this template to include dining out as discretionary Entertainment, that policy would need to be decided separately.

### TRANSPORT → `Living`

Reasonably safe for ordinary transportation expenses. This is a product convention rather than a universal rule; unusual travel or discretionary transport may not fit. The template represents everyday transportation, not every possible transport transaction.

### ENTERTAINMENT → `Entertainment`

Reasonably safe: the template name directly matches the existing bucket's purpose.

### SHOPPING

Not safe to map generically. “Shopping” may be essential household purchases (`Living`) or discretionary purchases (`Entertainment`). Choosing one without narrowing the template's meaning could move expenses into a different Radar/reporting bucket.

### SALARY

No existing `BucketType` is semantically appropriate for an income-only category. `Savings`, `Investment`, and the other values describe budget purposes; assigning one to Salary would conflate income classification with allocation or spending purpose.

## 3. Options for SHOPPING and SALARY

### A. Assign an existing BucketType

**Advantages**

- The template can be copied into the current required Category model.
- No schema or API changes are needed.
- Existing Budget/Radar/Report consumers continue to receive a valid enum.

**Disadvantages**

- A chosen value may be semantically wrong and affect existing calculations or grouping.
- `SHOPPING` remains ambiguous unless its meaning is narrowed.
- `SALARY` has no natural mapping; assigning an expense-oriented bucket risks misleading users and reports.

**Impact on the current system**

The Category can be created, but the chosen BucketType becomes persisted behavior, not just a label. For `SHOPPING`, the choice affects where related expenses are grouped. For `SALARY`, no mapping is recommended without explicit product approval.

### B. Do not offer the unresolved template as a Default Category

**Advantages**

- Avoids inventing budget meaning or misclassifying data.
- Does not affect current API, Category schema, Budget, or Radar.
- Allows the safe templates to be offered independently.

**Disadvantages**

- Users do not receive these templates as defaults for now.
- With the current required BucketType, custom Category creation for a pure income category still needs a separate compatibility decision.

**Impact on the current system**

No behavior changes. The unresolved templates may remain documented in the catalog as pending, but must not be copied into Categories while their BucketType is null.

### C. Wait for Budget Assignment decoupling

**Advantages**

- A Category can exist without a Budget assignment.
- Supports a semantically correct Salary category and unambiguous future Shopping category behavior.
- Keeps transaction capability separate from budget purpose.

**Disadvantages**

- Cannot be implemented under the stated constraints.
- Requires future storage/API design and a coordinated migration of existing BucketType consumers.
- Defers availability until compatibility with existing Budget/Radar/report flows is established.

**Impact on the current system**

No immediate impact because the decoupling is deferred. When undertaken, it will require a new optional assignment representation and a reviewed data migration; existing BucketType values must not be silently discarded or guessed.

## 4. Short-Term Recommendation

Under the constraint of not changing Category, migrations, Budget, or Radar:

1. **Offer `FOOD`, `TRANSPORT`, and `ENTERTAINMENT` as default Category templates.** Their current BucketType assignments are usable, subject to the stated meaning of each template.
2. **Do not copy `SHOPPING` or `SALARY` into user Categories yet.** Keep them marked unresolved in the catalog/design, but treat `BucketType == null` as not eligible for Category creation.
3. **Do not substitute a fallback BucketType.** In particular, do not map Salary to Savings or Investment merely because those values sound related to income use.
4. **For future Shopping availability, either narrow its meaning** (for example, “Household essentials” → `Living`) **or wait for optional Budget assignment.**
5. **For Salary, wait for Budget Assignment decoupling** unless the product explicitly approves a legacy mapping and its downstream meaning.

This allows a useful initial default set without changing current system behavior. It does not resolve the broader limitation that the current custom Category Create API also requires a BucketType for categories that have no reasonable budget assignment.
