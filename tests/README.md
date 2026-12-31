# DAMap Application Testing Guide

The DAMap boilerplate provides a standardized testing
foundation for application logic, ViewModels, services,
authentication and workflow integration.

Testing is organized into unit, component, integration and optional
browser smoke tests, all outside application source.

## 1. Testing Architecture

```text
tests/
├── unit/
│   ├── Bootstrap.test.ts
│   └── MemoryStorage.test.ts
├── components/                        # Add when needed
├── integration/
│   └── DamapQL.integration.test.ts
├── smoke/                             # Optional Playwright suite
├── helpers/
│   ├── setup.ts
│   └── memoryStorage.ts
└── README.md
```

For application-specific tests, add a portal subfolder inside the
appropriate category, e.g. `tests/unit/your-portal/`.
No application tests belong under `src/`.

## 2. Test Configurations

| Configuration                   | Purpose                           | Backend Required       |
|---------------------------------|-----------------------------------|------------------------|
| vitest.config.ts                | Unit and component tests (mocked) | No                     |
| vitest.integration.config.ts    | Service integration tests         | Yes                    |
| playwright.config.ts            | Browser smoke tests               | Depends on application |

Both Vitest configurations inherit the existing Vite
configuration, including path aliases and plugins.

Vitest discovers unit and component tests under `tests/unit` and
`tests/components`, and integration tests under `tests/integration`
using the respective configurations. Playwright smoke tests are not
discovered by Vitest. Library-owned tests remain in their own repositories.

## 3. Naming Conventions

| File                  | Purpose                            |
|-----------------------|------------------------------------|
| *.test.ts             | Unit testing                       |
| *.test.tsx            | React component testing            |
| *.integration.test.ts | Integration testing                |
| *.smoke.spec.ts       | Browser smoke testing (Playwright) |

The corresponding .spec.ts and .spec.tsx naming
conventions are also supported.

## 4. Unit Testing

Unit tests verify individual application components
without requiring an active backend.

Typical examples include:

- ViewModel behavior
- Business logic
- Data transformation
- Validation rules
- Utility functions
- Mocked services

### Example

```typescript
import { describe, expect, it } from "vitest";
import { MemoryStorage } from "../helpers/memoryStorage";

describe("MemoryStorage", () => {
    it("stores a value", () => {
        const storage = new MemoryStorage();

        storage.setItem("token", "example");

        expect(
            storage.getItem("token"),
        ).toBe("example");
    });
});
```

### Execution

Run all unit tests:

```powershell
npm run test
```

Watch mode:

```powershell
npm run test:watch
```

Run an individual test:

```powershell
npm run test -- tests/unit/MemoryStorage.test.ts
```

Direct Vitest execution:

```powershell
npx vitest run --config vitest.config.ts
```

## 5. Integration Testing

Integration tests verify communication between
the application, DAMap and DAMapQL.

Typical examples include:

- Authentication and authorization
- DAMap services
- Application-specific APIs
- Workflow operations
- Backend data retrieval
- Database-backed operations

Integration tests should use a dedicated
non-production backend and test database.

## 6. Integration Environment Setup

Create the local test environment:

```powershell
Copy-Item .env.test.example .env.test.local
```

Configure DAMapQL.

For Nginx reverse proxy:

```dotenv
VITE_TEST_BACKEND_URL=http://127.0.0.1:5176
VITE_TEST_API_ENDPOINT=/api
VITE_TEST_PING_PATH=/ping
```

For a direct backend with unprefixed routes:

```dotenv
VITE_TEST_BACKEND_URL=http://127.0.0.1:8998
VITE_TEST_API_ENDPOINT=
VITE_TEST_PING_PATH=/ping
```

If the direct backend serves routes under /api,
set VITE_TEST_API_ENDPOINT=/api instead.

DAMap services with hard-coded /api routes may
still require the Nginx proxy.

Never store passwords or tokens in VITE_ variables.
Do not commit .env.test.local.

## 7. Shared Integration Setup

The integration configuration automatically executes:

    tests/helpers/setup.ts

This file is responsible for:

- Browser storage compatibility
- Node.js window compatibility
- Browser event handling
- Test backend configuration
- DAMap initialization
- Server authentication mode

Application bootstrap and portal registration
are intentionally excluded.

Tests that require MapApi singleton initialization,
application ViewModels or additional services should
initialize those dependencies explicitly.

Each isolated integration test file receives
fresh in-memory storage. Tests within a file may
share state, so clear storage when needed.

## 8. Integration Test Example

The supplied DamapQL.integration.test.ts
verifies DAMap configuration and backend connectivity.

A simplified example:

```typescript
import { describe, expect, it } from "vitest";
import { getDamapConfig } from "@damap/config";

describe("DAMapQL Integration", () => {
    it("connects to the backend", async () => {
        const { appUrl, endpoint } = getDamapConfig();

        const response = await fetch(
            `${appUrl}${endpoint ?? ""}/ping`,
            {
                signal: AbortSignal.timeout(15000),
            },
        );

        expect(response.ok).toBe(true);
    });
});
```

A successful health request confirms connectivity.
It does not validate every backend service.

### Execution

```powershell
npm run test:integration
```

Run a specific integration test:

```powershell
npm run test:integration -- tests/integration/DamapQL.integration.test.ts
```

Direct Vitest execution:

```powershell
npx vitest run --config vitest.integration.config.ts
```

## 9. Authentication Integration Example

The following is an optional example for an
application-specific authentication integration test.

Suggested location:

    tests/integration/your-portal/Auth.integration.test.ts

```typescript
import {
    afterEach,
    describe,
    expect,
    it,
} from "vitest";

import AuthServices from
    "@damap/app/auth/services/authServices";

describe("Authentication Integration", () => {
    afterEach(() => {
        AuthServices.clearStorage();
    });

    it("authenticates a test user", async () => {
        const username =
            process.env.DAMAP_TEST_USERNAME;

        const password =
            process.env.DAMAP_TEST_PASSWORD;

        if (!username || !password) {
            throw new Error(
                "Configure private test-account credentials.",
            );
        }

        const user = await AuthServices.performLogin(
            username,
            password,
        );

        expect(user).not.toBeNull();

        expect(
            AuthServices.getAccessToken(),
        ).toBeTruthy();
    });
});
```

Use a dedicated test account. Supply its credentials
through private process environment variables or
a CI secret store.

Never commit credentials or log authentication tokens.

Use the actual authentication flow, including 2FA
where applicable. Clean up server-side test sessions
and records as required.

## 10. Portal-Specific Testing

Group each portal’s tests by test category:

```text
tests/
├── unit/your-portal/
│   └── PortalVM.test.ts
├── components/your-portal/
│   └── PortalPage.test.tsx
└── integration/your-portal/
    ├── TaskService.integration.test.ts
    └── Workflow.integration.test.ts
```

Run unit tests for a specific portal:

```powershell
npm run test -- tests/unit/your-portal
```

Run integration tests for a specific portal:

```powershell
npm run test:integration -- tests/integration/your-portal
```

## 11. React Component Testing

The default environment is Node.js.

Place React component tests under `tests/components/`.
For tests requiring browser DOM support, use the compatible jsdom
and Testing Library dependencies already installed. If jsdom is
missing, install a compatible version:

```powershell
npm install -D jsdom
```

Add the following directive at the beginning
of the component test file:

```typescript
// @vitest-environment jsdom
```

The Node compatibility setup is not intended
to simulate a complete browser or OpenLayers rendering.

## 12. Browser Smoke Testing — Playwright

Playwright verifies the running application in a real browser.
The boilerplate includes `@playwright/test`, `playwright.config.ts`
and smoke-test scripts in `package.json`.

### Test Location

Place application-specific browser tests in `tests/smoke/`.
Use the naming convention `*.smoke.spec.ts`, for example:

```text
tests/smoke/
└── YourPortal.smoke.spec.ts
```

Playwright discovers these tests independently of Vitest.

### Browser Installation (One Time per Machine)

From the repository root:

```powershell
npm ci
npx playwright install chromium
```

The Playwright package is installed by npm. Chromium is downloaded
separately and should not be committed to Git.

### Environment Configuration

Ensure the Playwright base URL matches the running frontend.
For the boilerplate development server on port 5176, set the
following in `.env.test.local` if the default differs:

```dotenv
PLAYWRIGHT_BASE_URL=http://localhost:5176
```

Start the backend if required, then start the frontend:

```powershell
npm run dev
```

### Execution

In a separate terminal at the repository root:

```powershell
# All smoke tests (headless)
npm run test:smoke

# Visible Chromium browser
npm run test:smoke:headed

# Interactive Playwright UI
npm run test:smoke:ui

# Run a specific smoke test file
npm run test:smoke -- tests/smoke/YourPortal.smoke.spec.ts
```

The boilerplate provides the testing infrastructure, not
application-specific smoke scenarios. If `tests/smoke/` is empty,
Playwright has no tests to run. Add a smoke test before executing
the suite.

Keep browser test credentials private and use non-production systems.

## 13. Testing Best Practices

- Keep unit tests independent of DAMapQL.
- Mock external dependencies in unit tests.
- Use explicitly named integration tests.
- Keep portal-specific tests in their category subfolders under `tests/`.
- Use a dedicated test backend and database.
- Prepare and clean up integration test fixtures.
- Avoid dependencies on test execution order.
- Never expose credentials or authentication tokens.

## 14. Validation Before Commit

```powershell
npm run lint
npm run test
npm run build
```

When the test backend is available:

```powershell
npm run test:integration
```

When browser smoke tests are available, install Chromium once:

```powershell
npx playwright install chromium
```

Start the frontend (and the test backend if required):

```powershell
npm run dev
```

Run the smoke suite in a separate terminal from the repository root:

```powershell
npm run test:smoke
# Or run with the browser visible
npm run test:smoke:headed
```

Only run this step after adding at least one `*.smoke.spec.ts` file
under `tests/smoke/`. An empty smoke directory is expected in a
fresh boilerplate project.
