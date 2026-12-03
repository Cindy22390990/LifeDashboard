# Category Initialization Trigger Decision

## 1. When are Default Categories created?

Create the approved defaults during the User's first authenticated onboarding session, after the User has been persisted and before the Category-dependent transaction flow is used.

Do not create them inside `AuthService.RegisterAsync`. Copy only the approved templates: `FOOD`, `TRANSPORT`, and `ENTERTAINMENT`.

## 2. What happens if initialization fails?

Keep the User account and authentication intact. Record or leave onboarding as incomplete, report the failure clearly, and provide a retry. Do not report successful initialization or silently route the failure as an authentication error.

Retries must use `SourceTemplateKey` so already-created copies are skipped. A User should not lose access to unrelated application areas, but transaction creation that requires a Category should wait until initialization succeeds or the User creates a valid Category through the supported recovery flow.

## 3. Is skipping allowed?

Do not offer a “skip default setup” action during initial onboarding. The product promise is to provide a usable default Category set; Users can delete unwanted defaults after setup.

An initialization failure is not a skip: the onboarding flow remains retryable. Once a default is intentionally deleted, normal initialization retries must not recreate it; retain its source/deletion state as described in [Category Template Source Tracking Design.md](./Category%20Template%20Source%20Tracking%20Design.md).

## 4. How should future Onboarding integrate?

Use a dedicated authenticated onboarding/application coordinator that calls `ICategoryTemplateCopyService` after account creation. Keep `AuthService` responsible for account creation and authentication, not product initialization.

The future flow should:

1. Obtain the User ID from the authenticated identity.
2. Invoke the copy operation and persist initialization/deletion state.
3. Show success or a clear retry state in the Frontend.
4. Allow Category-dependent transaction flows once defaults are ready, without making authentication itself depend on successful initialization.

The existing nullable `Category.SourceTemplateKey` migration provides per-copy identity. Preserve that key on deletion, or use a durable per-User Template tombstone if physical deletion is retained.
