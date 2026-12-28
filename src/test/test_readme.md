
# DAMap Application Testing Guide

The DAMap boilerplate provides a standardized testing
foundation for application logic, ViewModels, services,
authentication and workflow integration.

Testing is divided into two independent environments:

- Unit Testing — does not require DAMapQL.
- Integration Testing — requires a running DAMapQL instance.

## 1. Testing Architecture

Shared testing infrastructure is centralized under
`src/test/`, while application-specific tests remain
inside their respective modules or portals.

```text
src/
├── test/
│   ├── setup.ts
│   ├── memoryStorage.ts
│   ├── Bootstrap.test.ts
│   ├── MemoryStorage.test.ts
│   ├── DamapQL.integration.test.ts
│   └── test_readme.md
│
└── portals/
    └── YourPortal/
        ├── services/
        ├── vm/
        ├── pages/
        └── __tests__/
            ├── PortalVM.test.ts
            └── TaskService.integration.test.ts
```

Each portal remains responsible for its own tests.

## 2. Test Configurations

| Configuration | Purpose | Backend Required |
|---|---|---|
| vitest.config.ts | Unit and mocked tests | No |
| vitest.integration.config.ts | Service integration tests | Yes |

Both configurations inherit the existing Vite
configuration, including path aliases and plugins.

Tests inside src/libs/ are excluded because reusable
library tests belong to their respective libraries.

## 3. Naming Conventions

| File | Purpose |
|---|---|
| *.test.ts | Unit testing |
| *.test.tsx | React component testing |
| *.integration.test.ts | Integration testing |
| __tests__/ | Module-specific test directory |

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
import { MemoryStorage } from "./memoryStorage";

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
npm run test -- src/test/MemoryStorage.test.ts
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

    src/test/setup.ts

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
npm run test:integration -- src/test/DamapQL.integration.test.ts
```

Direct Vitest execution:

```powershell
npx vitest run --config vitest.integration.config.ts
```

## 9. Authentication Integration Example

The following is an optional example for an
application-specific authentication integration test.

Suggested location:

    src/portals/YourPortal/__tests__/Auth.integration.test.ts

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

Each portal should maintain its own test directory.

```text
portals/
└── YourPortal/
    ├── YourPortalVM.ts
    ├── YourPortalConfig.tsx
    ├── services/
    ├── pages/
    └── __tests__/
        ├── PortalVM.test.ts
        ├── TaskService.integration.test.ts
        └── Workflow.integration.test.ts
```

Run unit tests for a specific portal:

```powershell
npm run test -- src/portals/YourPortal/__tests__
```

Run integration tests for a specific portal:

```powershell
npm run test:integration -- src/portals/YourPortal/__tests__
```

## 11. React Component Testing

The default environment is Node.js.

For React component tests requiring browser DOM
support, install a compatible jsdom dependency:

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

## 12. Testing Best Practices

- Keep unit tests independent of DAMapQL.
- Mock external dependencies in unit tests.
- Use explicitly named integration tests.
- Keep portal-specific tests within their own portals.
- Use a dedicated test backend and database.
- Prepare and clean up integration test fixtures.
- Avoid dependencies on test execution order.
- Never expose credentials or authentication tokens.

## 13. Validation Before Commit

```powershell
npm run lint
npm run test
npm run build
```

When the test backend is available:

```powershell
npm run test:integration
```

